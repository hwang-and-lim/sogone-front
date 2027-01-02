"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { BellIcon, CheckIcon } from "@/components/ui/icons";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { PagedList } from "@/features/explore/components/PagedList";
import { getMe, notifyMeChanged, onMeChanged } from "@/features/me/api";
import { useAsync } from "@/hooks/useAsync";
import { timeAgo } from "@/lib/date";
import { getNotifications, markAllRead, markRead } from "../api";
import { groupByDate, notificationHref } from "../target";
import type { NotificationItem } from "../types";

/** 좋아요 알림은 묶이면서 같은 번호로 다시 안 읽음이 돼요. 그래서 시각까지 함께 봐요 */
const keyOf = (item: NotificationItem) => `${item.notificationId}:${item.createdAt}`;

/** 알림 (디자인: w-06-notifications) */
export function NotificationsView() {
  const me = useAsync(getMe);
  const { reload } = me;
  // 서버에 다시 묻지 않고 화면에서 먼저 읽음으로 바꿔요
  const [readKeys, setReadKeys] = useState<ReadonlySet<string>>(new Set());
  const [readUntil, setReadUntil] = useState(0);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // 목록을 새로 불러오는 김에 헤더의 안 읽은 표시도 맞춰요
    notifyMeChanged();
    return onMeChanged(reload);
  }, [reload]);

  const isRead = (item: NotificationItem) =>
    item.read || readKeys.has(keyOf(item)) || new Date(item.createdAt).getTime() <= readUntil;

  const open = (item: NotificationItem) => {
    if (isRead(item)) return;
    setReadKeys((prev) => new Set(prev).add(keyOf(item)));
    // 읽음으로 바꾸지 못해도 이동은 막지 않아요. 다음에 다시 안 읽음으로 보여요
    markRead(item.notificationId).catch(() => {});
  };

  const readAll = async () => {
    setSaving(true);
    setFailed(false);
    const now = Date.now();
    try {
      await markAllRead();
      setReadUntil(now);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8">
      <div className="flex flex-col gap-3">
        <div className="flex min-h-12 items-center justify-between gap-4">
          <h1 className="text-[22px] font-extrabold sm:text-5xl sm:leading-tight">알림</h1>
          {(me.data?.unreadNotificationCount ?? 0) > 0 && (
            <Button variant="paper" onClick={readAll} loading={saving}>
              <CheckIcon className="size-[18px]" />
              모두 읽음
            </Button>
          )}
        </div>
        {failed && (
          <p role="alert" className="text-[15px] font-semibold text-accent-strong">
            읽음으로 바꾸지 못했어요. 다시 눌러 주세요.
          </p>
        )}
      </div>
      <PagedList<NotificationItem>
        fetchPage={getNotifications}
        getKey={(item) => item.notificationId}
        renderList={(items) => (
          <div className="flex flex-col gap-8">
            {groupByDate(items).map(({ title, items: group }) => (
              <section key={title} className="flex flex-col gap-3">
                <h2 className="text-[13px] font-semibold text-ink-sub">{title}</h2>
                <ul className="flex flex-col gap-0.5">
                  {group.map((item) => (
                    <NotificationRow key={item.notificationId} item={item} read={isRead(item)} onOpen={() => open(item)} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
        empty={<p className="text-[15px] text-ink-sub">아직 알림이 없어요. 좋아요나 댓글이 달리면 여기에 모여요.</p>}
        errorMessage={() => "알림을 불러오지 못했어요. 다시 시도해 주세요."}
      />
    </div>
  );
}

type RowProps = { item: NotificationItem; read: boolean; onOpen: () => void };

function NotificationRow({ item, read, onOpen }: RowProps) {
  const href = notificationHref(item);
  const className = "flex min-h-[72px] w-full items-center gap-4 rounded-card py-2 text-left";
  const content = (
    <>
      {item.actor ? (
        <UserAvatar user={item.actor} className="size-11 text-[15px]" />
      ) : (
        <span aria-hidden className="glass grid size-11 shrink-0 place-items-center rounded-full">
          <BellIcon className="size-5" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] break-words group-hover:underline">
          <Message item={item} />
        </span>
        <time dateTime={item.createdAt} className="block text-[13px] text-ink-sub">
          {timeAgo(item.createdAt)}
        </time>
      </span>
      {!read && (
        <span className="size-2 shrink-0 rounded-full bg-accent">
          <span className="sr-only">안 읽음</span>
        </span>
      )}
    </>
  );

  return (
    <li>
      {href ? (
        <Link href={href} prefetch={false} onClick={onOpen} className={`group ${className}`}>
          {content}
        </Link>
      ) : read ? (
        <div className={className}>{content}</div>
      ) : (
        <button type="button" onClick={onOpen} className={className}>
          {content}
        </button>
      )}
    </li>
  );
}

/** 문장 앞의 닉네임을 굵게 */
function Message({ item: { actor, message } }: { item: NotificationItem }) {
  if (!actor || !message.startsWith(actor.nickname)) return message;
  return (
    <>
      <strong className="font-bold">{actor.nickname}</strong>
      {message.slice(actor.nickname.length)}
    </>
  );
}
