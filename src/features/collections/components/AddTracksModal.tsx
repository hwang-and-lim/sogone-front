"use client";

import { useRef, useState } from "react";
import { MusicPickerModal } from "@/features/community/components/MusicPickerModal";
import { type Picked, pickedKey } from "@/features/community/types";
import type { Track } from "@/lib/api/types";
import { collectionErrorMessage, setCollectionItem } from "../api";
import { MAX_ITEMS } from "../types";

type AddTracksModalProps = { open: boolean; collectionId: number; tracks: Track[]; onClose: () => void };

/** 고르는 대로 바로 담아요. 닫으면 onClose에서 목록을 다시 불러와요 */
export function AddTracksModal({ open, ...props }: AddTracksModalProps) {
  // 열 때마다 지금 담긴 곡으로 시작해요
  return <TrackAdder key={open ? "open" : "closed"} open={open} {...props} />;
}

function TrackAdder({ open, collectionId, tracks, onClose }: AddTracksModalProps) {
  const [picked, setPicked] = useState<Picked[]>(() => tracks.map((track) => ({ kind: "TRACK", track })));
  const [error, setError] = useState<string | null>(null);
  // 누른 순서대로 담기게 하나씩 보내요
  const queue = useRef(Promise.resolve());

  const save = (item: Picked, on: boolean) => {
    if (item.kind !== "TRACK") return;
    queue.current = queue.current.then(async () => {
      try {
        await setCollectionItem(collectionId, item.track, on);
      } catch (cause) {
        setError(collectionErrorMessage(cause));
        setPicked((prev) => (on ? prev.filter((other) => pickedKey(other) !== pickedKey(item)) : [...prev, item]));
      }
    });
  };

  const change = (next: Picked[]) => {
    const has = (list: Picked[], item: Picked) => list.some((other) => pickedKey(other) === pickedKey(item));
    setError(null);
    setPicked(next);
    next.filter((item) => !has(picked, item)).forEach((item) => save(item, true));
    picked.filter((item) => !has(next, item)).forEach((item) => save(item, false));
  };

  return (
    <MusicPickerModal
      open={open}
      // 아직 저장하는 중인 곡까지 목록에 나오게 기다려요
      onClose={() => queue.current.then(onClose)}
      picked={picked}
      onChange={change}
      max={MAX_ITEMS}
      tracksOnly
      countLabel="담은 곡"
      error={error}
    />
  );
}
