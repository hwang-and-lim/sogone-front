"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { CheckIcon, StarIcon } from "@/components/ui/icons";
import { scoreLabel } from "@/features/tracks/rating";
import { ApiError } from "@/lib/api/client";
import { setUserFollow } from "../api";
import type { UserRating } from "../types";

/** 프로필 이미지 올리기가 아직 없어서 닉네임 첫 글자를 보여 줘요 */
export function UserAvatar({ nickname, className }: { nickname: string; className: string }) {
  return (
    <span aria-hidden className={`glass grid shrink-0 place-items-center rounded-full font-bold ${className}`}>
      {nickname.slice(0, 1)}
    </span>
  );
}

/** 평가한 곡·앨범이 이어지는 주소와 표지 정보 */
export function ratedItem(rating: UserRating) {
  const item = rating.track ?? rating.album;
  if (!item) return null;
  return {
    href: `/${rating.track ? "tracks" : "albums"}/${item.appleId}`,
    appleId: item.appleId,
    title: item.title,
    artistName: item.artistName,
    artworkUrl: item.artworkUrl,
  };
}

export function ScoreBadge({ score }: { score: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-2 text-[13px] font-semibold">
      <StarIcon className="size-3 text-accent" />
      <span className="sr-only">별점</span>
      {scoreLabel(score)}
    </span>
  );
}

/** 표지 아래에 제목과 그 사람이 준 별점 */
export function RatedCover({ rating }: { rating: UserRating }) {
  const item = ratedItem(rating);
  if (!item) return null;
  return (
    <li className="min-w-0">
      <Link href={item.href} prefetch={false} className="group block">
        <Artwork seed={item.appleId} artworkUrl={item.artworkUrl} alt="" size={400} sizes="(min-width: 640px) 140px, 45vw" vinyl />
        <p className="mt-2 truncate text-sm font-medium group-hover:underline">{item.title}</p>
        <ScoreBadge score={rating.score} />
      </Link>
    </li>
  );
}

type FollowButtonProps = {
  userId: number;
  nickname: string;
  following: boolean;
  /** 화면의 팔로워 수를 함께 고칠 때 */
  onChange?: (following: boolean) => void;
};

/** 화면을 먼저 바꾸고, 실패하면 되돌려요 */
export function FollowButton({ userId, nickname, following: initial, onChange }: FollowButtonProps) {
  const [following, setFollowing] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = (next: boolean) => {
    setFollowing(next);
    onChange?.(next);
  };

  const toggle = async () => {
    const next = !following;
    setBusy(true);
    setError(null);
    change(next);
    try {
      await setUserFollow(userId, next);
    } catch (cause) {
      change(!next);
      const isBlocked = cause instanceof ApiError && cause.code === "BLOCKED_USER";
      setError(isBlocked ? "팔로우할 수 없는 사용자예요." : "저장하지 못했어요. 다시 눌러 주세요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex shrink-0 flex-col items-end gap-2">
      <Button
        variant={following ? "glass" : "primary"}
        aria-pressed={following}
        aria-label={`${nickname} ${following ? "팔로잉" : "팔로우"}`}
        onClick={toggle}
        disabled={busy}
        className="font-semibold"
      >
        {following && <CheckIcon className="size-[18px] text-accent" />}
        {following ? "팔로잉" : "팔로우"}
      </Button>
      {error && (
        <p role="alert" className="text-[13px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
    </div>
  );
}

type SectionProps = { id: string; title: string; moreHref?: string; children: ReactNode };

export function ProfileSection({ id, title, moreHref, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <h2 id={id} className="min-w-0 text-lg font-bold tracking-tight break-words sm:text-[22px]">
          {title}
        </h2>
        {moreHref && (
          <Link href={moreHref} prefetch={false} aria-label={`${title} 더보기`} className="-my-2 flex h-12 min-w-12 shrink-0 items-center justify-end text-[13px] text-muted hover:text-ink">
            더보기
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
