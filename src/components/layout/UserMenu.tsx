"use client";

import Link from "next/link";
import { BellIcon } from "@/components/ui/icons";
import { getMe } from "@/features/me/api";
import { useAsync } from "@/hooks/useAsync";

export function UserMenu() {
  const me = useAsync(getMe);
  const unread = me.data?.unreadNotificationCount ?? 0;

  return (
    <div className="ml-auto flex shrink-0 items-center gap-3 sm:gap-5 md:ml-0">
      <Link
        href="/notifications"
        prefetch={false}
        aria-label={unread > 0 ? `알림, 안 읽은 알림 ${unread}개` : "알림"}
        className="relative grid size-9 place-items-center rounded-full text-ink hover:bg-ink/5"
      >
        <BellIcon className="size-5" />
        {unread > 0 && (
          <span aria-hidden className="absolute right-1.5 top-1.5 size-2 rounded-full bg-accent ring-2 ring-white" />
        )}
      </Link>
      <Link
        href="/me"
        prefetch={false}
        aria-label="내 프로필"
        className="grid size-9 place-items-center glass rounded-full text-sm font-bold text-ink"
      >
        {me.data?.nickname.slice(0, 1) ?? ""}
      </Link>
    </div>
  );
}
