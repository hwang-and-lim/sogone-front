"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { StarRatingInput } from "@/components/ui/StarRatingInput";
import { TrashIcon } from "@/components/ui/icons";
import { scoreLabel } from "@/features/tracks/rating";
import type { RatingTarget } from "../api";

type MyScoreInputProps = {
  target: RatingTarget;
  myScore: number | null;
  busy: boolean;
  error: string | null;
  onRate: (score: number) => void;
  onDelete: () => void;
};

/** 내 별점 남기기·바꾸기·지우기 */
export function MyScoreInput({ target, myScore, busy, error, onRate, onDelete }: MyScoreInputProps) {
  const [confirming, setConfirming] = useState(false);
  const isAlbum = target === "albums";

  return (
    <div>
      <div className="flex h-12 items-center gap-2">
        <p className="text-[15px] font-bold">{myScore ? "내 별점" : isAlbum ? "이 앨범 어땠나요?" : "이 곡 어땠나요?"}</p>
        {myScore && (
          <p className="text-[15px] font-semibold text-ink" aria-live="polite">
            {scoreLabel(myScore)}점
          </p>
        )}
        {myScore && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={busy}
            className="ml-auto flex h-12 min-w-12 items-center justify-end text-[13px] text-ink-sub underline-offset-2 hover:text-ink hover:underline"
          >
            <TrashIcon className="size-[18px]" />
            지우기
          </button>
        )}
      </div>
      <StarRatingInput value={myScore} onChange={onRate} disabled={busy} />
      {error && (
        <p role="alert" className="mt-2 text-[13px] font-semibold text-accent-strong">
          {error}
        </p>
      )}

      <Modal open={confirming} title="별점을 지울까요?" onClose={() => setConfirming(false)}>
        <p className="text-[15px] text-ink-sub">
          {isAlbum ? "이 앨범에 남긴 리뷰도 함께 지워져요." : "이 곡에 남긴 리뷰와 태그도 함께 지워져요."}
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="quiet" onClick={() => setConfirming(false)}>
            취소
          </Button>
          <Button
            onClick={() => {
              setConfirming(false);
              onDelete();
            }}
          >
            <TrashIcon className="size-[18px]" />
            지우기
          </Button>
        </div>
      </Modal>
    </div>
  );
}
