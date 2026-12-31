"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { StarRatingInput } from "@/components/ui/StarRatingInput";
import { getTrack, rateTrack } from "@/features/tracks/api";
import { TrackDetailSkeleton } from "@/features/tracks/components/TrackDetailSkeleton";
import { myRatingKey, scoreLabel } from "@/features/tracks/rating";
import type { TrackDetail } from "@/features/tracks/types";
import { useAsync } from "@/hooks/useAsync";
import { deleteReview, saveReview, saveTags } from "../api";
import { reviewErrorMessage } from "../errors";
import { MAX_TAGS } from "../tags";
import { TagPicker } from "./TagPicker";

const MAX_REVIEW_LENGTH = 1000;

/** 리뷰 쓰기·고치기 (디자인: w-13-write-review) */
export function ReviewFormView({ appleId }: { appleId: string }) {
  const detail = useAsync(useCallback(() => getTrack(appleId), [appleId]));

  if (detail.status === "loading") return <TrackDetailSkeleton />;
  if (detail.status === "error") {
    return (
      <section className="flex min-h-80 flex-col items-center justify-center gap-6 text-center">
        <p className="text-xl font-bold">곡 정보를 불러오지 못했어요</p>
        <Link
          href={`/tracks/${appleId}`}
          replace
          className="inline-flex h-12 items-center rounded-full bg-accent px-6 font-bold text-white"
        >
          곡으로 돌아가기
        </Link>
      </section>
    );
  }
  // 저장된 평가가 바뀌면 입력칸을 새 내용으로 다시 채워요
  return <ReviewForm key={myRatingKey(appleId, detail.data.myRating)} track={detail.data} />;
}

function ReviewForm({ track }: { track: TrackDetail }) {
  const { appleId, myRating } = track;
  const router = useRouter();
  const [score, setScore] = useState<number | null>(myRating?.score ?? null);
  const [review, setReview] = useState(myRating?.review ?? "");
  const [isPrivate, setIsPrivate] = useState(myRating ? !myRating.isPublic : false);
  const [tags, setTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const text = review.trim();
  const hadReview = Boolean(myRating?.review);
  const canSave = score !== null && (text !== "" || tags.length > 0 || hadReview);

  const close = () => {
    const trackPath = `/tracks/${appleId}`;
    if (cameFrom(trackPath)) router.back();
    else router.replace(trackPath);
  };

  const save = async () => {
    if (score === null) return;
    setSaving(true);
    setError(null);
    try {
      // 리뷰와 태그는 별점이 있어야 저장돼요. 중간에 실패하면 다시 눌러도 같은 결과가 돼요
      if (score !== myRating?.score) await rateTrack(appleId, score);
      if (text) await saveReview(appleId, text, !isPrivate);
      else if (hadReview) await deleteReview(appleId);
      // 태그 저장은 전체를 바꾸는 API라, 새로 고르지 않았으면 전에 단 태그를 그대로 둬요
      if (tags.length > 0) await saveTags(appleId, tags);
      setTags([]);
      close();
    } catch (cause) {
      setError(reviewErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    // 안에 태그 입력 form이 있어서(form은 겹칠 수 없어요) 여기는 section으로 두고 버튼으로 저장해요
    <section className="glass-card flex flex-col gap-6 rounded-[20px] p-6">
      <h1 className="text-2xl font-extrabold sm:text-[32px]">{hadReview ? "리뷰 고치기" : "리뷰 쓰기"}</h1>

      <div className="flex items-center gap-4">
        <div className="w-[72px] shrink-0">
          <Artwork seed={track.album.appleId} artworkUrl={track.album.artworkUrl} alt="" size={144} sizes="72px" vinyl />
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{track.title}</p>
          <p className="truncate text-sm text-ink-sub">{track.artistName}</p>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-bold">별점</h2>
          {score !== null && (
            <p aria-live="polite" className="text-sm font-semibold text-accent-strong">
              {scoreLabel(score)}점
            </p>
          )}
        </div>
        <StarRatingInput value={score} onChange={setScore} disabled={saving} />
        <p className="text-[13px] text-muted">별 왼쪽을 누르면 0.5점</p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="review-text" className="text-[15px] font-bold">
          리뷰
        </label>
        <textarea
          id="review-text"
          value={review}
          onChange={(event) => setReview(event.target.value)}
          maxLength={MAX_REVIEW_LENGTH}
          rows={6}
          placeholder="이 곡을 어떻게 들었나요?"
          aria-describedby="review-hint"
          className="glass w-full resize-y rounded-[14px] p-4 text-base leading-relaxed outline-none placeholder:text-muted focus:outline-2 focus:outline-accent/50"
        />
        <div className="flex justify-between gap-2 text-[13px] text-muted">
          <p id="review-hint">{hadReview && !text ? "비운 채로 저장하면 리뷰가 지워져요. 별점은 남아요." : ""}</p>
          <p className="shrink-0">
            {review.length.toLocaleString("ko-KR")} / {MAX_REVIEW_LENGTH.toLocaleString("ko-KR")}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h2 id="review-tags" className="text-[15px] font-bold">
            어떤 분위기였나요?
          </h2>
          <p className="text-[13px] text-muted">추천에 반영돼요. {MAX_TAGS}개까지 고를 수 있어요.</p>
        </div>
        <TagPicker appleId={appleId} selected={tags} onChange={setTags} />
        {myRating && (
          <p className="text-[13px] text-muted">이 곡에 전에 단 태그가 있으면, 새로 고른 태그로 모두 바뀌어요.</p>
        )}
      </div>

      <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 border-t border-line pt-6">
        <span>
          <span className="block text-[15px] font-bold">나만 보기</span>
          <span className="block text-[13px] text-muted">켜면 팔로워에게도 리뷰가 보이지 않아요</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={isPrivate}
          onChange={(event) => setIsPrivate(event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative h-7 w-12 shrink-0 rounded-full bg-ink/20 transition peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-0.5 after:left-0.5 after:size-6 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm font-semibold text-accent-strong">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="glass" onClick={close} disabled={saving}>
          취소
        </Button>
        <Button onClick={save} disabled={!canSave || saving}>
          {saving ? "저장하는 중" : hadReview ? "저장하기" : "등록하기"}
        </Button>
      </div>
    </section>
  );
}

type NavigationHistory = { currentEntry: { index: number } | null; entries: () => { url: string | null }[] };

/** 바로 앞 화면이 path인지. 맞으면 뒤로 가서 방문 기록이 겹치지 않게 해요 (Navigation API가 없으면 false) */
function cameFrom(path: string) {
  const navigation = (window as unknown as { navigation?: NavigationHistory }).navigation;
  const index = navigation?.currentEntry?.index ?? 0;
  const previous = index > 0 ? navigation?.entries()[index - 1]?.url : null;
  return previous ? new URL(previous).pathname === path : false;
}
