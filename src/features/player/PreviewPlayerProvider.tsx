"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type PreviewPlayer = {
  /** 지금 재생 중인 곡의 appleId */
  playingId: string | null;
  /** 같은 곡이면 멈추고, 다른 곡이면 그 곡을 처음부터 재생해요 */
  toggle: (appleId: string, previewUrl: string) => void;
  /** 재생 위치(초). 재생 중인 곡에만 의미가 있어요 */
  currentTime: number;
  duration: number;
};

const PreviewPlayerContext = createContext<PreviewPlayer | null>(null);

/** 미리듣기는 한 번에 한 곡만 재생해요 */
export function PreviewPlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [time, setTime] = useState({ currentTime: 0, duration: 0 });

  useEffect(() => {
    const audio = new Audio();
    const stop = () => setPlayingId(null);
    const tick = () =>
      setTime({ currentTime: audio.currentTime, duration: Number.isFinite(audio.duration) ? audio.duration : 0 });
    audio.addEventListener("ended", stop);
    audio.addEventListener("error", stop);
    audio.addEventListener("timeupdate", tick);
    audio.addEventListener("loadedmetadata", tick);
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.removeEventListener("ended", stop);
      audio.removeEventListener("error", stop);
      audio.removeEventListener("timeupdate", tick);
      audio.removeEventListener("loadedmetadata", tick);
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
      setTime({ currentTime: 0, duration: 0 });
      setPlayingId(appleId);
      audio.play().catch(() => setPlayingId(null));
    },
    [playingId],
  );

  return <PreviewPlayerContext value={{ playingId, toggle, ...time }}>{children}</PreviewPlayerContext>;
}

export function usePreviewPlayer() {
  const player = useContext(PreviewPlayerContext);
  if (!player) throw new Error("usePreviewPlayer는 PreviewPlayerProvider 안에서 써야 해요");
  return player;
}
