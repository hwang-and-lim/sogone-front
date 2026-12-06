"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type PreviewPlayer = {
  /** 지금 재생 중인 곡의 appleId */
  playingId: string | null;
  /** 같은 곡이면 멈추고, 다른 곡이면 그 곡을 처음부터 재생해요 */
  toggle: (appleId: string, previewUrl: string) => void;
};

const PreviewPlayerContext = createContext<PreviewPlayer | null>(null);

/** 미리듣기는 한 번에 한 곡만 재생해요 */
export function PreviewPlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    const audio = new Audio();
    const stop = () => setPlayingId(null);
    audio.addEventListener("ended", stop);
    audio.addEventListener("error", stop);
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.removeEventListener("ended", stop);
      audio.removeEventListener("error", stop);
    };
  }, []);

  const toggle = useCallback(
    (appleId: string, previewUrl: string) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (playingId === appleId) {
        audio.pause();
        setPlayingId(null);
        return;
      }

      audio.src = previewUrl;
      setPlayingId(appleId);
      audio.play().catch(() => setPlayingId(null));
    },
    [playingId],
  );

  return <PreviewPlayerContext value={{ playingId, toggle }}>{children}</PreviewPlayerContext>;
}

export function usePreviewPlayer() {
  const player = useContext(PreviewPlayerContext);
  if (!player) throw new Error("usePreviewPlayer는 PreviewPlayerProvider 안에서 써야 해요");
  return player;
}
