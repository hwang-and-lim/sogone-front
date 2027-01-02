"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { BellIcon, BookmarkIcon, CollectionIcon, LogoutIcon, MusicIcon, SettingsIcon } from "@/components/ui/icons";
import { Spinner } from "@/components/ui/Spinner";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { leave } from "@/features/settings/leave";

type ProfileMenuProps = {
  /** 불러오는 중이거나 실패했으면 null. 그래도 로그아웃은 할 수 있어요 */
  user: { nickname: string; profileImageUrl: string | null } | null;
  unread: number;
  loading: boolean;
};

const MY_MUSIC = [
  { href: "/me#favorite-tracks", label: "인생곡", Icon: MusicIcon },
  { href: "/me/collections", label: "컬렉션", Icon: CollectionIcon },
  { href: "/me/wishlist", label: "들어볼래요", Icon: BookmarkIcon },
] as const;

const ITEM = "flex h-12 w-full items-center gap-4 rounded-[14px] px-4 text-left text-[15px] font-medium hover:bg-ink/5";

/** 헤더의 프로필 버튼. 누르면 프로필·알림·내 음악·계정 설정·로그아웃이 나와요 */
export function ProfileMenu({ user, unread, loading }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    // 헤더는 페이지를 옮겨도 그대로 있어서, 뒤로 갈 때도 직접 닫아요
    const onPopState = () => setOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onPopState);
    };
  }, [open]);

  const avatar = user ?? { nickname: "" };
  return (
    <div
      ref={root}
      className="relative hidden sm:block"
      // Tab으로 메뉴 밖에 나가면 닫아요
      onBlur={(event) => event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && close()}
    >
      <button
        ref={button}
        type="button"
        aria-label="내 메뉴"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="flex size-12 items-center justify-end rounded-full"
      >
        <UserAvatar user={avatar} className={`size-10 text-sm text-ink ${loading ? "animate-pulse" : ""}`} />
      </button>
      {open && (
        // 유리 효과의 헤더 안에서는 뒤를 흐리게 할 수 없어서, 뒤 글자가 비치지 않게 흰색으로 채워요
        <div id={panelId} className="absolute top-full right-0 w-72 rounded-[20px] border border-line bg-white p-2 shadow-[0_10px_30px_rgb(21_25_26/0.16)]">
          <Link href="/me" prefetch={false} onClick={close} className="flex items-center gap-4 rounded-[14px] p-4 hover:bg-ink/5">
            <UserAvatar user={avatar} className="size-12 text-base" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base font-bold">{user?.nickname ?? "마이"}</span>
              <span className="block text-[13px] text-muted">내 프로필 보기</span>
            </span>
            <span aria-hidden className="text-muted">
              →
            </span>
          </Link>
          <ul>
            <li>
              <Link href="/notifications" prefetch={false} onClick={close} className={ITEM}>
                <BellIcon />
                알림
                {unread > 0 && (
                  <span className="ml-auto text-[13px] font-bold text-accent-strong">
                    <span className="sr-only">안 읽은 알림 </span>
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </Link>
            </li>
            {MY_MUSIC.map(({ href, label, Icon }, index) => (
              <li key={href} className={index === 0 ? "mt-2 border-t border-line pt-2" : undefined}>
                <Link href={href} prefetch={false} onClick={close} className={ITEM}>
                  <Icon />
                  {label}
                </Link>
              </li>
            ))}
            <li className="mt-2 border-t border-line pt-2">
              <Link href="/me/settings" prefetch={false} onClick={close} className={ITEM}>
                <SettingsIcon />
                계정 설정
              </Link>
            </li>
            <li>
              <button
                type="button"
                disabled={leaving}
                aria-busy={leaving || undefined}
                onClick={() => {
                  setLeaving(true);
                  leave();
                }}
                className={ITEM}
              >
                <LogoutIcon />
                로그아웃
                {leaving && <Spinner className="ml-auto size-4" />}
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
