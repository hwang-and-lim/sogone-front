"use client";

import { useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { StarRatingInput } from "@/components/ui/StarRatingInput";
import { hasReview, myRatingKey, scoreLabel } from "@/features/tracks/rating";
import type { MyRating } from "@/features/tracks/types";
import { deleteReview, rate, saveReview, saveTags } from "../api";
import { reviewErrorMessage } from "../errors";
import type { ReviewSubject } from "../subject";
import { MAX_TAGS } from "../tags";
import { TagPicker } from "./TagPicker";

const MAX_REVIEW_LENGTH = 1000;

type ReviewModalProps = {
  open: boolean;
  subject: ReviewSubject;
  myRating: MyRating | null;
  onClose: () => void;
  /** 저장한 뒤의 내 평가를 넘겨줘요 */
  onSaved: (rating: MyRating) => void;
};

/** 리뷰 쓰기·고치기 모달 (디자인: w-13-write-review) */
export function ReviewModal({ open, subject, myRating, onClose, onSaved }: ReviewModalProps) {
  // 처음 열 때 만들고, 닫아도 그대로 둬서 쓰던 내용이 사라지지 않아요. "취소"를 누르면 새로 시작해요
  const [opened, setOpened] = useState(open);
  const [draft, setDraft] = useState(0);
  if (open && !opened) setOpened(true);

  return (
    <Modal open={open} title={hasReview(myRating) ? "리뷰 고치기" : "리뷰 쓰기"} onClose={onClose} wide>
      {opened && (
        <ReviewForm
          // 저장된 평가가 바뀌면 입력칸을 새 내용으로 다시 채워요
          key={`${draft}:${myRatingKey(subject.appleId, myRating)}`}
          subject={subject}
          myRating={myRating}
          onCancel={() => {
            setDraft((prev) => prev + 1);
            onClose();
          }}
          onSaved={(rating) => {
            setDraft((prev) => prev + 1);
            onSaved(rating);
            onClose();
          }}
        />
      )}
    </Modal>
  );
}

type ReviewFormProps = Pick<ReviewModalProps, "subject" | "myRating" | "onSaved"> & { onCancel: () => void };

function ReviewForm({ subject, myRating, onSaved, onCancel }: ReviewFormProps) {
  const { target, appleId, title, artistName, cover } = subject;
  const isAlbum = target === "albums";
  const [score, setScore] = useState<number | null>(myRating?.score ?? null);
  const [review, setReview] = useState(myRating?.review ?? "");
  const [isPrivate, setIsPrivate] = useState(myRating ? !myRating.isPublic : false);
  const [tags, setTags] = useState<string[]>(myRating?.tags ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const text = review.trim();
  const hadText = Boolean(myRating?.review);
  const hadReview = hasReview(myRating);
  const savedTags = myRating?.tags ?? [];
  const canSave = score !== null && (text !== "" || tags.length > 0 || hadReview);

  const save = async () => {
    if (score === null) return;
    setSaving(true);
    setError(null);
    try {
      // 리뷰와 태그는 별점이 있어야 저장돼요. 중간에 실패하면 다시 눌러도 같은 결과가 돼요
      let ratingId = myRating?.id;
      if (ratingId === undefined || score !== myRating?.score) ratingId = (await rate(target, appleId, score)).ratingId;
      if (text) await saveReview(target, appleId, text, !isPrivate);
      else if (hadText) await deleteReview(target, appleId);
      // 글이 없으면 공개 여부도 태그와 함께 저장해요
      const tagsChanged = tags.length !== savedTags.length || tags.some((tag) => !savedTags.includes(tag));
      if (tagsChanged || (!text && tags.length > 0)) await saveTags(appleId, tags, !isPrivate);
      onSaved({ id: ratingId, score, review: text || null, isPublic: !isPrivate, tags });
    } catch (cause) {
      setError(reviewErrorMessage(cause));
      setSaving(false);
    }
  };

  return (
    // 안에 태그 입력 form이 있어서(form은 겹칠 수 없어요) form 없이 버튼으로 저장해요
    <>
      <div className="flex items-center gap-4">
        <div className="w-[72px] shrink-0">
          <Artwork seed={cover.seed} artworkUrl={cover.artworkUrl} alt="" sizes="72px" vinyl />
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{title}</p>
          <p className="truncate text-[15px] text-ink-sub">{artistName}</p>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-bold">별점</h2>
          {score !== null && (
            <p aria-live="polite" className="text-[15px] font-semibold text-ink">
              {scoreLabel(score)}점
            </p>
          )}
        </div>
        <StarRatingInput value={score} onChange={setScore} disabled={saving} />
        <p className="text-[13px] text-ink-sub">별 왼쪽을 누르면 0.5점</p>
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
          rows={4}
          placeholder={isAlbum ? "이 앨범을 어떻게 들었나요?" : "이 곡을 어떻게 들었나요?"}
          aria-describedby="review-hint"
          className="glass w-full resize-y rounded-[14px] p-4 text-[15px] leading-relaxed outline-none placeholder:text-ink-sub focus:outline-2 focus:outline-accent/50"
        />
        <div className="flex justify-between gap-2 text-[13px] text-ink-sub">
          <p id="review-hint">{hadReview && !text && tags.length === 0 ? "비운 채로 저장하면 리뷰가 지워져요. 별점은 남아요." : ""}</p>
          <p className="shrink-0">
            {review.length.toLocaleString("ko-KR")} / {MAX_REVIEW_LENGTH.toLocaleString("ko-KR")}
          </p>
        </div>
      </div>

      {/* 태그는 곡에만 달 수 있어요 */}
      {!isAlbum && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <h2 id="review-tags" className="text-[15px] font-bold">
              어떤 분위기였나요?
            </h2>
            <p className="text-[13px] text-ink-sub">리뷰에 보이고 추천에 반영돼요. {MAX_TAGS}개까지 고를 수 있어요.</p>
          </div>
          <TagPicker appleId={appleId} labelledBy="review-tags" selected={tags} onChange={setTags} />
        </div>
      )}

      <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 border-t border-line pt-6">
        <span>
          <span className="block text-[15px] font-bold">나만 보기</span>
          <span className="block text-[13px] text-ink-sub">켜면 팔로워에게도 리뷰가 보이지 않아요</span>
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
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="glass" onClick={onCancel} disabled={saving}>
          취소
        </Button>
        <Button onClick={save} disabled={!canSave} loading={saving}>
          {saving ? "저장하는 중" : hadReview ? "저장하기" : "등록하기"}
        </Button>
      </div>
    </>
  );
}
