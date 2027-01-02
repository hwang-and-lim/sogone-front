"use client";

import { useState } from "react";
import { HeartIcon } from "./icons";

export type LikeResult = { likeCount: number; liked: boolean };

type LikeButtonProps = {
  liked: boolean;
  count: number;
  onToggle: (liked: boolean) => Promise<LikeResult>;
  errorMessage: (error: unknown) => string;
};

/** 좋아요. 서버에서 새 값이 오면 눌러 둔 상태 대신 그 값을 보여 줘요 */
export function LikeButton(props: LikeButtonProps) {
  return <Like key={`${props.liked}:${props.count}`} {...props} />;
}

function Like({ liked, count, onToggle, errorMessage }: LikeButtonProps) {
  const [like, setLike] = useState({ liked, count });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 화면을 먼저 바꾸고, 실패하면 되돌려요
  const toggle = async () => {
    const before = like;
    const next = !before.liked;
    setBusy(true);
    setError(null);
    setLike({ liked: next, count: Math.max(0, before.count + (next ? 1 : -1)) });
    try {
      const result = await onToggle(next);
      setLike({ liked: result.liked, count: result.likeCount });
    } catch (cause) {
      setLike(before);
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={like.liked}
        aria-label={`좋아요 ${like.count}개`}
        className={`inline-flex h-12 min-w-12 items-center gap-2 text-[13px] ${
          like.liked ? "font-semibold text-accent-strong" : "text-ink-sub hover:text-ink"
        }`}
      >
        <HeartIcon filled={like.liked} className="size-4" />
        {like.count.toLocaleString("ko-KR")}
      </button>
      {error && (
        <p role="alert" className="text-[13px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
    </div>
  );
}
