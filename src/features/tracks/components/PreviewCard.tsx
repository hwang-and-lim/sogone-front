"use client";

import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import { reportListen } from "@/lib/api/events";
import { usePreviewPlayer } from "@/features/player/PreviewPlayerProvider";

const PREVIEW_SECONDS = 30;

function clock(seconds: number) {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** 30초 미리듣기 줄. 곡 정보 카드 안에 들어가요 */
export function PreviewCard({ appleId, previewUrl }: { appleId: string; previewUrl: string | null }) {
  const player = usePreviewPlayer();
  const playing = player.playingId === appleId;
  const total = playing && player.duration > 0 ? player.duration : PREVIEW_SECONDS;
  const current = playing ? player.currentTime : 0;

  const handleToggle = () => {
    if (!previewUrl) return;
    if (!playing) reportListen({ appleId, eventType: "PREVIEW_PLAY", screen: "TRACK" });
    player.toggle(appleId, previewUrl);
  };

  return (
    <section aria-label="미리듣기" className="flex items-center gap-4">
      <button
        type="button"
        disabled={!previewUrl}
        onClick={handleToggle}
        aria-label={playing ? "미리듣기 멈추기" : "미리듣기 재생"}
        className="grid size-[52px] shrink-0 place-items-center rounded-full bg-accent text-white shadow-[0_6px_18px_rgb(222_66_33/0.25)] transition hover:brightness-105 disabled:opacity-40"
      >
        {playing ? <PauseIcon className="size-5" /> : <PlayIcon className="translate-x-0.5 size-5" />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-[15px] font-semibold">{previewUrl ? "30초 미리듣기" : "미리듣기 없음"}</p>
          <p className="shrink-0 whitespace-nowrap text-xs tabular-nums text-muted">
            {clock(current)} / {clock(total)}
          </p>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-sm bg-line">
          <div className="h-full bg-accent" style={{ width: `${Math.min(100, (current / total) * 100)}%` }} />
        </div>
        <p className="mt-2 text-[11px] text-muted">Apple Music 제공</p>
      </div>
    </section>
  );
}
