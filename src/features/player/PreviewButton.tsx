"use client";

import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import { type ListenScreen, reportListen } from "@/lib/api/events";
import type { Track } from "@/lib/api/types";
import { usePreviewPlayer } from "./PreviewPlayerProvider";

/** 목록의 곡 옆에 놓는 미리듣기 버튼. 미리듣기가 없는 곡이면 안 보여요 */
export function PreviewButton({ track, screen }: { track: Track; screen: ListenScreen }) {
  const player = usePreviewPlayer();
  const { appleId, previewUrl, title } = track;
  if (!previewUrl) return null;
  const playing = player.playingId === appleId;
  return (
    <button
      type="button"
      aria-label={`${title} ${playing ? "미리듣기 멈추기" : "미리듣기"}`}
      onClick={() => {
        if (!playing) reportListen({ appleId, eventType: "PREVIEW_PLAY", screen });
        player.toggle(appleId, previewUrl);
      }}
      className="glass grid size-12 shrink-0 place-items-center rounded-full hover:bg-white/70"
    >
      {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
    </button>
  );
}
