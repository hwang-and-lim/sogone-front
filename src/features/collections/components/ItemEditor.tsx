"use client";

import { useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/icons";
import { collectionErrorMessage, reorderCollection, setCollectionItem } from "../api";
import type { CollectionItem } from "../types";

type ItemEditorProps = { collectionId: number; items: CollectionItem[]; onCancel: () => void; onSaved: () => void };

/** 곡 순서를 바꾸고 빼요. 저장을 눌러야 바뀌어요 */
export function ItemEditor({ collectionId, items, onCancel, onSaved }: ItemEditorProps) {
  const [tracks, setTracks] = useState(() => items.map(({ track }) => track));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const move = (index: number, by: -1 | 1) =>
    setTracks((prev) => {
      const next = [...prev];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });

  const save = async () => {
    setSaving(true);
    setError(null);
    const left = new Set(tracks.map(({ appleId }) => appleId));
    const kept = items.filter(({ track }) => left.has(track.appleId));
    try {
      for (const { track } of items) {
        if (!left.has(track.appleId)) await setCollectionItem(collectionId, track, false);
      }
      if (kept.some(({ track }, index) => track.appleId !== tracks[index].appleId)) {
        await reorderCollection(collectionId, tracks.map(({ appleId }) => appleId));
      }
      onSaved();
    } catch (cause) {
      setError(collectionErrorMessage(cause));
      setSaving(false);
    }
  };

  const button = "grid size-12 shrink-0 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink disabled:opacity-30";
  return (
    <section aria-label="곡 정리" className="flex flex-col gap-4">
      <ol className="divide-y divide-line">
        {tracks.map(({ appleId, title, artistName, artworkUrl }, index) => (
          <li key={appleId} className="flex items-center gap-2 py-2">
            <Artwork seed={appleId} artworkUrl={artworkUrl} alt="" sizes="48px" className="w-12 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium">{title}</p>
              <p className="truncate text-[13px] text-muted">{artistName}</p>
            </div>
            <div className="flex shrink-0">
              <button type="button" disabled={saving || index === 0} onClick={() => move(index, -1)} aria-label={`${title} 위로 옮기기`} className={button}>
                <span aria-hidden>↑</span>
              </button>
              <button type="button" disabled={saving || index === tracks.length - 1} onClick={() => move(index, 1)} aria-label={`${title} 아래로 옮기기`} className={button}>
                <span aria-hidden>↓</span>
              </button>
              <button type="button" disabled={saving} onClick={() => setTracks((prev) => prev.filter((other) => other.appleId !== appleId))} aria-label={`${title} 빼기`} className={button}>
                <CloseIcon className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ol>
      {tracks.length === 0 && <p className="text-[15px] text-ink-sub">저장하면 모든 곡이 빠져요.</p>}
      {error && (
        <p role="alert" className="text-sm font-semibold text-accent-strong">
          {error}
        </p>
      )}
      {/* 곡이 많아도 저장 버튼이 보이게 아래에 붙여 둬요. 모바일은 하단 메뉴 위에 */}
      <div className="glass-bar sticky bottom-28 flex justify-end gap-2 self-end rounded-full p-2 sm:bottom-6">
        <Button variant="glass" onClick={onCancel} disabled={saving}>
          취소
        </Button>
        <Button onClick={save} loading={saving}>
          저장
        </Button>
      </div>
    </section>
  );
}
