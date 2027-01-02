"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { DetailError } from "@/components/ui/DetailError";
import { BookmarkIcon, StarIcon } from "@/components/ui/icons";
import { CoverSkeletons, SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { ProfileCollections } from "@/features/collections/components/CollectionListViews";
import { LoadError } from "@/features/explore/components/PagedList";
import { MoreMenu } from "@/features/moderation/components/MoreMenu";
import { UnblockButton } from "@/features/moderation/components/UnblockButton";
import { useAsync } from "@/hooks/useAsync";
import { getFavoriteTracks, getUserProfile, getUserRatings } from "../api";
import type { UserProfile, UserRef } from "../types";
import { FavoriteTracksEditor } from "./FavoriteTracksEditor";
import { FollowButton, ProfileSection, RatedCover } from "./parts";
import { ProfileEditModal } from "./ProfileEditModal";
import { TasteSection } from "./TasteSection";

const RECENT_SHOWN = 6;

/** 마이 화면과 다른 사람의 프로필 (디자인: w-22-my, m-22-my) */
export function ProfileView({ user }: { user: UserRef }) {
  const profile = useAsync(useCallback(() => getUserProfile(user), [user]));

  if (profile.status === "loading") return <ProfileSkeleton />;
  if (profile.status === "error") {
    return (
      <DetailError
        error={profile.error}
        notFoundCode="USER_NOT_FOUND"
        notFoundTitle="사용자를 찾을 수 없어요"
        failedTitle="프로필을 불러오지 못했어요"
      />
    );
  }

  const { userId, nickname, stats, isMe, isBlocked, isFollowing } = profile.data;
  const ratingsHref = isMe ? "/me/ratings" : `/users/${userId}/ratings`;
  return (
    <div className="flex flex-col gap-6">
      {/* 다시 불러온 값이 달라지면 눌러 둔 상태 대신 그 값을 보여 줘요 */}
      <ProfileHeader key={`${isFollowing}:${stats.followerCount}`} profile={profile.data} ratingsHref={ratingsHref} onChanged={profile.reload} />
      {isBlocked ? (
        <p className="glass rounded-[20px] p-6 text-[15px] text-ink-sub">차단한 사용자예요. 차단을 해제하면 평가와 인생곡을 볼 수 있어요.</p>
      ) : (
        <>
          <FavoriteTracks userId={userId} title={`${nickname}님의 인생곡`} isMe={isMe} />
          <ProfileCollections userId={userId} isMe={isMe} />
          {isMe && <TasteSection nickname={nickname} />}
          <RecentRatings user={isMe ? "me" : String(userId)} moreHref={ratingsHref} />
          {stats.hitRate !== null && <HitRate value={stats.hitRate} isMe={isMe} />}
        </>
      )}
      {isMe && (
        <Link
          href="/me/settings"
          prefetch={false}
          className="glass inline-flex h-[52px] items-center self-center rounded-full px-6 text-[15px] font-semibold hover:bg-white/70"
        >
          설정
        </Link>
      )}
    </div>
  );
}

type ProfileHeaderProps = { profile: UserProfile; ratingsHref: string; onChanged: () => void };

function ProfileHeader({ profile, ratingsHref, onChanged }: ProfileHeaderProps) {
  const { userId, nickname, bio, stats, isMe, isBlocked } = profile;
  const [following, setFollowing] = useState(profile.isFollowing);
  const [editing, setEditing] = useState(false);
  // 받아 온 팔로워 수에는 그때의 내 팔로우가 들어 있어요
  const followers = Math.max(0, stats.followerCount + Number(following) - Number(profile.isFollowing));

  return (
    <header className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-60 items-center gap-4">
          <UserAvatar user={profile} className="size-16 text-[22px] sm:size-[88px] sm:text-[30px]" />
          <div className="min-w-0">
            <h1 className="text-[22px] leading-tight font-extrabold tracking-tight break-words sm:text-[32px]">{nickname}</h1>
            {bio && <p className="mt-2 text-[15px] break-words whitespace-pre-line text-muted">{bio}</p>}
          </div>
        </div>
        {isMe && (
          <Button variant="glass" onClick={() => setEditing(true)} className="font-semibold">
            프로필 편집
          </Button>
        )}
        {!isMe && (
          <div className="flex items-center gap-4">
            {isBlocked ? (
              <UnblockButton userId={userId} nickname={nickname} onDone={onChanged} />
            ) : (
              <FollowButton userId={userId} nickname={nickname} following={profile.isFollowing} onChange={setFollowing} />
            )}
            <MoreMenu target={{ type: "USER", id: userId, user: { userId, nickname } }} isBlocked={isBlocked} onBlocked={onChanged} />
          </div>
        )}
      </div>

      <ul className="glass grid grid-cols-4 rounded-[20px] p-2 sm:max-w-[480px]">
        <Stat href={isBlocked ? undefined : ratingsHref} label="평가" value={stats.ratingCount} />
        <Stat href={isBlocked ? undefined : ratingsHref} label="리뷰" value={stats.reviewCount} />
        <Stat href={`/users/${userId}/followers`} label="팔로워" value={followers} />
        <Stat href={`/users/${userId}/following`} label="팔로잉" value={stats.followingCount} />
      </ul>

      {isMe && (
        <Link
          href="/me/wishlist"
          prefetch={false}
          className="glass flex h-14 items-center justify-between gap-4 rounded-[20px] px-6 text-[15px] font-semibold hover:bg-white/70 sm:max-w-[480px]"
        >
          <span className="flex items-center gap-2">
            <BookmarkIcon filled className="size-[18px] text-accent" />
            들어볼래요
          </span>
          <span aria-hidden className="text-muted">
            →
          </span>
        </Link>
      )}

      {isMe && (
        <ProfileEditModal open={editing} profile={profile} onClose={() => setEditing(false)} onSaved={onChanged} />
      )}
    </header>
  );
}

function Stat({ href, label, value }: { href?: string; label: string; value: number }) {
  const content = (
    <>
      <span className="text-lg font-extrabold sm:text-2xl">{value.toLocaleString("ko-KR", { notation: "compact" })}</span>
      <span className="text-[13px] text-muted">{label}</span>
    </>
  );
  const className = "flex min-h-14 flex-col items-center justify-center";
  return (
    <li>
      {href ? (
        <Link href={href} prefetch={false} className={`${className} rounded-[14px] hover:bg-white/40`}>
          {content}
        </Link>
      ) : (
        <span className={className}>{content}</span>
      )}
    </li>
  );
}

function FavoriteTracks({ userId, title, isMe }: { userId: number; title: string; isMe: boolean }) {
  const [editing, setEditing] = useState(false);
  const favorites = useAsync(useCallback(() => getFavoriteTracks(userId), [userId]));
  // 프로필을 불러온 뒤에야 이 칸이 생겨서, 헤더 메뉴의 "인생곡"으로 왔으면 직접 옮겨 줘요
  useEffect(() => {
    if (window.location.hash === "#favorite-tracks") document.getElementById("favorite-tracks")?.scrollIntoView();
  }, []);
  const row = "flex gap-4 overflow-x-auto pb-2";
  const card = "w-[108px] shrink-0 sm:w-[140px]";

  return (
    <ProfileSection
      id="favorite-tracks"
      title={title}
      action={
        isMe && favorites.status === "success" && !editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="인생곡 편집"
            className="-my-2 flex h-12 min-w-12 shrink-0 items-center justify-end text-[13px] text-muted hover:text-ink"
          >
            {favorites.data.length > 0 ? "편집" : "고르기"}
          </button>
        ) : undefined
      }
    >
      {editing && favorites.status === "success" && (
        <FavoriteTracksEditor
          initial={favorites.data.map(({ track }) => track)}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            favorites.reload();
          }}
        />
      )}
      {favorites.status === "loading" && <CoverSkeletons label="인생곡을 불러오는 중" count={5} className="flex gap-4 overflow-hidden pb-2" itemClassName={card} />}
      {favorites.status === "error" && <LoadError message="인생곡을 불러오지 못했어요." onRetry={favorites.reload} />}
      {!editing && favorites.status === "success" && favorites.data.length === 0 && <p className="py-4 text-[15px] text-ink-sub">아직 고른 인생곡이 없어요.</p>}
      {!editing && favorites.status === "success" && favorites.data.length > 0 && (
        <ol className={row}>
          {favorites.data.map(({ track }) => (
            <li key={track.appleId} className={card}>
              <Link href={`/tracks/${track.appleId}`} prefetch={false} className="group block">
                <Artwork seed={track.appleId} artworkUrl={track.artworkUrl} alt="" sizes="140px" />
                <p className="mt-2 truncate text-[13px] font-semibold group-hover:underline">{track.title}</p>
                <p className="truncate text-xs text-muted">{track.artistName}</p>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </ProfileSection>
  );
}

function RecentRatings({ user, moreHref }: { user: UserRef; moreHref: string }) {
  const recent = useAsync(useCallback(() => getUserRatings(user, { type: "TRACK", sort: "LATEST" }, 0, RECENT_SHOWN), [user]));
  const grid = "grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6";
  const hasMore = recent.status === "success" && recent.data.totalElements > 0;

  return (
    <ProfileSection id="recent-ratings" title="최근 평가한 곡" moreHref={hasMore ? moreHref : undefined}>
      {recent.status === "loading" && <CoverSkeletons label="최근 평가를 불러오는 중" count={RECENT_SHOWN} className={grid} />}
      {recent.status === "error" && <LoadError message="평가한 곡을 불러오지 못했어요." onRetry={recent.reload} />}
      {recent.status === "success" && !hasMore && <p className="py-4 text-[15px] text-ink-sub">아직 평가한 곡이 없어요.</p>}
      {hasMore && (
        <ul className={grid}>
          {recent.data.content.map((rating) => (
            <RatedCover key={rating.ratingId} rating={rating} />
          ))}
        </ul>
      )}
    </ProfileSection>
  );
}

function HitRate({ value, isMe }: { value: number; isMe: boolean }) {
  return (
    <section aria-labelledby="hit-rate" className="glass flex items-center justify-between gap-4 rounded-[20px] p-6">
      <div>
        <h2 id="hit-rate" className="text-base font-bold">
          추천 적중률
        </h2>
        <p className="text-[13px] text-muted">{isMe ? "내가" : "이 사용자가"} 추천한 곡에 다른 사람들이 준 평균 별점</p>
      </div>
      <p className="flex shrink-0 items-center gap-2 text-[22px] font-extrabold">
        <StarIcon className="size-4 text-accent" />
        {value.toFixed(1)}
      </p>
    </section>
  );
}

export function ProfileSkeleton() {
  return (
    <SkeletonGroup label="프로필을 불러오는 중" className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <SkeletonBox className="size-16 shrink-0 rounded-full sm:size-[88px]" />
        <SkeletonBox className="h-8 w-40 rounded" />
      </div>
      <SkeletonBox className="h-[72px] rounded-[20px] sm:max-w-[480px]" />
      <SkeletonBox className="h-52 rounded-[20px]" />
      <SkeletonBox className="h-80 rounded-[20px]" />
    </SkeletonGroup>
  );
}
