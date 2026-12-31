"use client";

import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { BookmarkIcon, PauseIcon, PlayIcon, StarIcon } from "@/components/ui/icons";
import { Spinner } from "@/components/ui/Spinner";
import type { PostAttachment } from "@/features/home/types";
import { usePreviewPlayer } from "@/features/player/PreviewPlayerProvider";
import { setWishlist } from "@/features/tracks/api";
import { scoreLabel } from "@/features/tracks/rating";
import { reportListen } from "@/lib/api/events";
import type { Track } from "@/lib/api/types";
import { communityErrorMessage } from "../errors";
import { type Picked, pickedItem, pickedKey, type PostType } from "../types";

export const POST_TYPES: { value: PostType; label: string }[] = [
  { value: "RECOMMEND", label: "추천해요" },
  { value: "REQUEST", label: "찾아요" },
  { value: "TALK", label: "이야기" },
];

export const typeLabel = (type: PostType) => POST_TYPES.find((item) => item.value === type)?.label;

type MusicRowProps = {
  item: Picked;
  /** 글쓴이가 준 별점 (1~10) */
  score?: number | null;
};

/** 글과 댓글에 붙은 곡·앨범 한 줄. 곡이면 미리듣기 버튼도 보여요 */
export function MusicRow({ item, score = null }: MusicRowProps) {
  const music = pickedItem(item);
  return (
    <li className="flex items-center gap-2">
      <Link
        href={`/${item.kind === "TRACK" ? "tracks" : "albums"}/${music.appleId}`}
        prefetch={false}
        className="group flex min-w-0 flex-1 items-center gap-4 py-2"
      >
        <Artwork seed={music.appleId} artworkUrl={music.artworkUrl} alt="" size={120} sizes="48px" className="w-12 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium group-hover:underline">{music.title}</span>
          <span className="block truncate text-[13px] text-muted">
            {item.kind === "ALBUM" && "앨범, "}
            {music.artistName}
          </span>
        </span>
        {score !== null && (
          <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold">
            <StarIcon className="size-3 text-accent" />
            <span className="sr-only">글쓴이의 별점</span>
            {scoreLabel(score)}
          </span>
        )}
      </Link>
      {item.kind === "TRACK" && <PreviewButton track={item.track} />}
    </li>
  );
}

function PreviewButton({ track }: { track: Track }) {
  const player = usePreviewPlayer();
  const { appleId, previewUrl, title } = track;
  if (!previewUrl) return null;
  const playing = player.playingId === appleId;
  return (
    <button
      type="button"
      aria-label={`${title} ${playing ? "미리듣기 멈추기" : "미리듣기"}`}
      onClick={() => {
        if (!playing) reportListen({ appleId, eventType: "PREVIEW_PLAY", screen: "COMMUNITY" });
        player.toggle(appleId, previewUrl);
      }}
      className="glass grid size-12 shrink-0 place-items-center rounded-full hover:bg-white/70"
    >
      {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
    </button>
  );
}

export function AttachmentList({ attachments }: { attachments: PostAttachment[] }) {
  return (
    <ul>
      {attachments.map((item) => (
        <MusicRow key={pickedKey(item)} item={item} score={item.authorScore} />
      ))}
    </ul>
  );
}

/** 글에 붙은 곡을 들어볼래요에 모두 담아요. 앨범은 담을 수 없어서 곡이 없으면 안 보여요 */
export function WishlistAllButton({ attachments, label }: { attachments: PostAttachment[]; label: string }) {
  const tracks = attachments.filter((item) => item.kind === "TRACK");
  const [saved, setSaved] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (tracks.length === 0) return null;

  const left = tracks.filter((item) => !item.inWishlist && !saved.includes(item.track.appleId)).map((item) => item.track.appleId);
  const done = left.length === 0;

  const add = async () => {
    setSaving(true);
    setError(null);
    const results = await Promise.allSettled(left.map((appleId) => setWishlist(appleId, true)));
    setSaved((prev) => [...prev, ...left.filter((_, index) => results[index].status === "fulfilled")]);
    const failed = results.find((result) => result.status === "rejected");
    if (failed) setError(communityErrorMessage(failed.reason));
    setSaving(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={add}
        disabled={done || saving}
        aria-busy={saving || undefined}
        className={`inline-flex h-12 items-center gap-2 text-[13px] font-semibold ${done ? "text-accent-strong" : "text-ink-sub hover:text-ink"}`}
      >
        {saving ? <Spinner className="size-4" /> : <BookmarkIcon filled={done} className="size-4" />}
        <span aria-live="polite">{done ? "들어볼래요에 담았어요" : label}</span>
      </button>
      {error && (
        <p role="alert" className="text-[13px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
    </div>
  );
}
