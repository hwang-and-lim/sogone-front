"use client";

import { Artwork } from "@/components/ui/Artwork";
import { CloseIcon } from "@/components/ui/icons";
import type { Track } from "@/lib/api/types";

type TrackOrderListProps = { tracks: Track[]; onChange: (tracks: Track[]) => void; disabled?: boolean };

/** 곡 순서를 바꾸고 빼는 목록. 저장은 쓰는 쪽에서 해요 */
export function TrackOrderList({ tracks, onChange, disabled = false }: TrackOrderListProps) {
  const move = (index: number, by: -1 | 1) => {
    const next = [...tracks];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  };

  const button = "grid size-12 shrink-0 place-items-center rounded-full text-ink-sub hover:bg-ink/5 hover:text-ink disabled:opacity-30";
  return (
    <ol className="flex flex-col gap-0.5 divide-y divide-line">
      {tracks.map(({ appleId, title, artistName, artworkUrl }, index) => (
        <li key={appleId} className="flex items-center gap-2 py-2">
          <Artwork seed={appleId} artworkUrl={artworkUrl} alt="" sizes="48px" className="w-12 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-medium">{title}</p>
            <p className="truncate text-[13px] text-ink-sub">{artistName}</p>
          </div>
          <div className="flex shrink-0">
            <button type="button" disabled={disabled || index === 0} onClick={() => move(index, -1)} aria-label={`${title} 위로 옮기기`} className={button}>
              <span aria-hidden>↑</span>
            </button>
            <button type="button" disabled={disabled || index === tracks.length - 1} onClick={() => move(index, 1)} aria-label={`${title} 아래로 옮기기`} className={button}>
              <span aria-hidden>↓</span>
            </button>
            <button type="button" disabled={disabled} onClick={() => onChange(tracks.filter((other) => other.appleId !== appleId))} aria-label={`${title} 빼기`} className={button}>
              <CloseIcon className="size-4" />
            </button>
          </div>
        </li>
      ))}
    </ol>
  );
}
