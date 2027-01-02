"use client";

import Link from "next/link";
import { useState } from "react";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { PagedList } from "@/features/explore/components/PagedList";
import { type BlockedUser, getBlockedUsers } from "../api";
import { UnblockButton } from "./UnblockButton";

/** 차단 목록 (디자인: dm-10-blocked) */
export function BlockedListView() {
  return (
    <section className="glass-card mx-auto flex w-full max-w-[640px] flex-col gap-3 card-20 card-p-4">
      <div className="flex flex-col gap-3">
        <Link href="/me/settings" prefetch={false} className="flex h-12 min-w-12 items-center self-start text-[15px] text-ink-sub hover:text-ink">
          ← 설정
        </Link>
        <h1 className="text-[22px] font-extrabold">차단 목록</h1>
        <p className="text-[13px] text-ink-sub">차단한 사람의 글·댓글·리뷰는 보이지 않고, 알림도 오지 않아요. 상대에게는 차단 사실을 알리지 않아요.</p>
      </div>
      <PagedList<BlockedUser>
        fetchPage={getBlockedUsers}
        getKey={(user) => user.userId}
        renderItem={(user) => <BlockedRow key={user.userId} user={user} />}
        listClassName="flex flex-col gap-0.5 divide-y divide-line"
        empty={<p className="py-4 text-[15px] text-ink-sub">차단한 사람이 없어요.</p>}
        errorMessage={() => "차단 목록을 불러오지 못했어요. 다시 시도해 주세요."}
      />
    </section>
  );
}

function BlockedRow({ user }: { user: BlockedUser }) {
  const [unblocked, setUnblocked] = useState(false);
  return (
    <li className="flex items-center gap-4 py-4">
      <Link href={`/users/${user.userId}`} prefetch={false} className="group flex min-w-0 flex-1 items-center gap-4">
        <UserAvatar user={user} className="size-12 text-[15px]" />
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold group-hover:underline">{user.nickname}</span>
          <span className="block text-[13px] text-ink-sub">
            <time dateTime={user.blockedAt}>{new Date(user.blockedAt).toLocaleDateString("ko-KR")}</time> 차단
          </span>
        </span>
      </Link>
      {unblocked ? (
        <p role="status" className="shrink-0 text-[13px] text-ink-sub">
          해제했어요
        </p>
      ) : (
        <UnblockButton userId={user.userId} nickname={user.nickname} onDone={() => setUnblocked(true)} />
      )}
    </li>
  );
}
