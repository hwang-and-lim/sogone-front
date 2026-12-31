"use client";

import Link from "next/link";
import { useEffect } from "react";
import { BellIcon } from "@/components/ui/icons";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { getMe, onMeChanged } from "@/features/me/api";
import { useAsync } from "@/hooks/useAsync";
import { useAuthReady } from "./AuthGuard";

type Me = { nickname: string; profileImageUrl: string | null; unreadNotificationCount: number } | null;

/** 알림·프로필 버튼. 내 정보는 로그인 확인이 끝난 뒤에 불러와요 */
export function UserMenu() {
  return useAuthReady() ? <UserMenuWithMe /> : <UserMenuView me={null} loading />;
}

function UserMenuWithMe() {
  const me = useAsync(getMe);
  const { reload } = me;
  useEffect(() => onMeChanged(reload), [reload]);
  // 다른 탭이나 앱을 보다가 돌아오면 그사이 온 알림이 있는지 다시 확인해요
  useEffect(() => {
    const check = () => document.visibilityState === "visible" && reload();
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [reload]);
  return <UserMenuView me={me.data} loading={me.status === "loading"} />;
}

function UserMenuView({ me, loading = false }: { me: Me; loading?: boolean }) {
  const unread = me?.unreadNotificationCount ?? 0;

  return (
    <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
      <Link
        href="/notifications"
        prefetch={false}
        aria-label={unread > 0 ? `알림, 안 읽은 알림 ${unread}개` : "알림"}
        className="relative grid size-12 place-items-center rounded-full text-ink hover:bg-ink/5"
      >
        <BellIcon className="size-5" />
        {unread > 0 && (
          <span aria-hidden className="absolute right-3 top-3 size-2 rounded-full bg-accent ring-2 ring-white" />
        )}
      </Link>
      <Link
        href="/me"
        prefetch={false}
        aria-label="내 프로필"
        className="hidden size-12 items-center justify-end sm:flex"
      >
        <UserAvatar user={me ?? { nickname: "" }} className={`size-10 text-sm text-ink ${loading ? "animate-pulse" : ""}`} />
      </Link>
    </div>
  );
}
