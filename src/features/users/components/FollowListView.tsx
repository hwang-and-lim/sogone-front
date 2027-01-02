"use client";

import Link from "next/link";
import { useCallback } from "react";
import { tabClass } from "@/components/ui/Tabs";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { PagedList } from "@/features/explore/components/PagedList";
import { getMe } from "@/features/me/api";
import { useAsync } from "@/hooks/useAsync";
import { ApiError } from "@/lib/api/client";
import { getFollowUsers } from "../api";
import type { FollowKind, FollowUser, UserRef } from "../types";
import { FollowButton } from "./parts";

const TABS: { kind: FollowKind; label: string; empty: string }[] = [
  { kind: "followers", label: "팔로워", empty: "아직 팔로워가 없어요." },
  { kind: "following", label: "팔로잉", empty: "아직 팔로우한 사람이 없어요." },
];

/** 팔로워·팔로잉 목록 */
export function FollowListView({ user, kind }: { user: UserRef; kind: FollowKind }) {
  const me = useAsync(getMe);
  const fetchPage = useCallback((page: number) => getFollowUsers(user, kind, page), [user, kind]);
  const { label, empty } = TABS.find((tab) => tab.kind === kind)!;

  return (
    <section className="mx-auto flex w-full max-w-[640px] flex-col gap-3">
      <Link href={`/users/${user}`} prefetch={false} className="flex h-12 min-w-12 items-center self-start text-[15px] text-ink-sub hover:text-ink">
        ← 프로필
      </Link>
      <h1 className="sr-only">{label}</h1>
      <nav aria-label="팔로우 목록" className="flex gap-6">
        {TABS.map((tab) => (
          <Link
            key={tab.kind}
            href={`/users/${user}/${tab.kind}`}
            replace
            prefetch={false}
            aria-current={tab.kind === kind ? "page" : undefined}
            className={tabClass(tab.kind === kind)}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <PagedList<FollowUser>
        fetchPage={fetchPage}
        getKey={(item) => item.userId}
        renderItem={(item) => (
          <li key={item.userId} className="flex items-center gap-4 py-2">
            <Link href={`/users/${item.userId}`} prefetch={false} className="group flex min-w-0 flex-1 items-center gap-4">
              <UserAvatar user={item} className="size-14 text-lg" />
              <span className="truncate text-[15px] font-medium group-hover:underline">{item.nickname}</span>
            </Link>
            {/* 나에게는 팔로우 버튼이 없어요. 내가 누구인지 확인한 뒤에 보여 줘요 */}
            {me.data && me.data.userId !== item.userId && <FollowButton userId={item.userId} nickname={item.nickname} following={item.isFollowing} quiet />}
          </li>
        )}
        listClassName="flex flex-col gap-0.5"
        empty={<p className="py-4 text-[15px] text-ink-sub">{empty}</p>}
        errorMessage={(error) =>
          error instanceof ApiError && error.code === "USER_NOT_FOUND" ? "사용자를 찾을 수 없어요." : "목록을 불러오지 못했어요. 다시 시도해 주세요."
        }
        header={(first) => <p className="text-[13px] text-ink-sub">{first.totalElements.toLocaleString("ko-KR")}명</p>}
      />
    </section>
  );
}
