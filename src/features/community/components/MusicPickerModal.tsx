"use client";

import { useCallback, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { Chips } from "@/components/ui/Chips";
import { CheckIcon, PlusIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { SearchField } from "@/components/ui/SearchField";
import { searchByType } from "@/features/explore/api";
import { RowsSkeleton } from "@/features/explore/components/items";
import { getUserRatings } from "@/features/users/api";
import { useAsync } from "@/hooks/useAsync";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { type Picked, pickedItem, pickedKey } from "../types";

type Kind = Picked["kind"];

const KINDS: { value: Kind; label: string }[] = [
  { value: "TRACK", label: "곡" },
  { value: "ALBUM", label: "앨범" },
];

/** 검색어가 없으면 최근에 평가한 곡·앨범을 보여 줘요 */
async function findMusic(kind: Kind, q: string): Promise<Picked[]> {
  if (!q) {
    const rated = await getUserRatings("me", { type: kind, sort: "LATEST" }, 0, 20);
    return rated.content.flatMap((rating): Picked[] => {
      if (rating.track) return [{ kind: "TRACK", track: rating.track }];
      return rating.album ? [{ kind: "ALBUM", album: rating.album }] : [];
    });
  }
  if (kind === "TRACK") {
    const { content } = await searchByType(q, "TRACK", 0);
    return content.map((track) => ({ kind: "TRACK", track }));
  }
  const { content } = await searchByType(q, "ALBUM", 0);
  return content.map((album) => ({ kind: "ALBUM", album }));
}

type MusicPickerModalProps = {
  open: boolean;
  onClose: () => void;
  picked: Picked[];
  onChange: (picked: Picked[]) => void;
  max: number;
  /** 댓글에는 곡만 붙일 수 있어요 */
  tracksOnly?: boolean;
  /** 고른 개수 앞에 붙는 말 */
  countLabel?: string;
  /** 고르는 대로 저장할 때, 저장하지 못한 이유 */
  error?: string | null;
};

/** 글과 댓글에 붙일 곡 고르기 (디자인: dw-02-add-tracks) */
export function MusicPickerModal({ open, onClose, ...props }: MusicPickerModalProps) {
  return (
    <Modal open={open} title={props.tracksOnly ? "곡 추가" : "곡·앨범 추가"} onClose={onClose} wide>
      {/* 열 때마다 빈 검색창으로 시작해요 */}
      {open && <MusicPicker {...props} onDone={onClose} />}
    </Modal>
  );
}

type MusicPickerProps = Omit<MusicPickerModalProps, "open" | "onClose"> & { onDone: () => void };

function MusicPicker({ picked, onChange, max, tracksOnly = false, countLabel = "추가할 곡", error, onDone }: MusicPickerProps) {
  const [kind, setKind] = useState<Kind>("TRACK");
  const [text, setText] = useState("");
  const typed = useDebouncedValue(text.trim());
  const q = typed.length >= 2 ? typed : "";
  const list = useAsync(useCallback(() => findMusic(kind, q), [kind, q]));
  const full = picked.length >= max;

  const toggle = (item: Picked, on: boolean) =>
    onChange(on ? picked.filter((other) => pickedKey(other) !== pickedKey(item)) : [...picked, item]);

  return (
    <>
      <div className="flex flex-col gap-3">
        <SearchField label="곡, 앨범, 아티스트 검색" value={text} onChange={(event) => setText(event.target.value)} data-autofocus />
        {!tracksOnly && <Chips label="종류" options={KINDS} value={kind} onChange={setKind} />}
      </div>

      <div>
        <p className="text-[13px] font-bold">{q ? "검색 결과" : "최근 평가"}</p>
        <div className="h-[min(360px,40dvh)] overflow-y-auto overscroll-contain">
          {list.status === "loading" && <RowsSkeleton label="불러오는 중" />}
          {list.status === "error" && (
            <p role="alert" className="py-6 text-[15px] text-accent-strong">
              불러오지 못했어요. 잠시 후 다시 검색해 주세요.
            </p>
          )}
          {list.data?.length === 0 && (
            <p className="py-6 text-[13px] text-ink-sub">{q ? "검색 결과가 없어요." : "두 글자 이상 입력해 검색해 주세요."}</p>
          )}
          <ul className="flex flex-col gap-0.5">
            {list.data?.map((item) => {
              const music = pickedItem(item);
              const on = picked.some((other) => pickedKey(other) === pickedKey(item));
              return (
                <li key={pickedKey(item)} className="flex items-center gap-4 py-2">
                  <Artwork seed={music.appleId} artworkUrl={music.artworkUrl} alt="" sizes="48px" className="w-12 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-medium">{music.title}</p>
                    <p className="truncate text-[13px] text-ink-sub">{music.artistName}</p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={`${music.title} ${on ? "빼기" : "담기"}`}
                    disabled={!on && full}
                    onClick={() => toggle(item, on)}
                    className={`grid size-12 shrink-0 place-items-center rounded-full transition disabled:opacity-40 ${
                      on ? "bg-accent text-white" : "glass hover:bg-white/70"
                    }`}
                  >
                    {on ? <CheckIcon className="size-4" /> : <PlusIcon className="size-4" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between gap-4">
        <p aria-live="polite" className="text-[13px] text-ink-sub">
          {countLabel} {picked.length} / {max}
        </p>
        <Button onClick={onDone}>완료</Button>
      </div>
    </>
  );
}
