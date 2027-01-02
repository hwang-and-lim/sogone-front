"use client";

import { useState } from "react";
import { EditBar } from "@/components/ui/EditBar";
import { TrackOrderList } from "@/features/tracks/components/TrackOrderList";
import { collectionErrorMessage, reorderCollection, setCollectionItem } from "../api";
import type { CollectionItem } from "../types";

type ItemEditorProps = { collectionId: number; items: CollectionItem[]; onCancel: () => void; onSaved: () => void };

/** 곡 순서를 바꾸고 빼요. 저장을 눌러야 바뀌어요 */
export function ItemEditor({ collectionId, items, onCancel, onSaved }: ItemEditorProps) {
  const [tracks, setTracks] = useState(() => items.map(({ track }) => track));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <section aria-label="곡 정리" className="flex flex-col gap-4">
      <TrackOrderList tracks={tracks} onChange={setTracks} disabled={saving} />
      {tracks.length === 0 && <p className="text-[15px] text-ink-sub">저장하면 모든 곡이 빠져요.</p>}
      <EditBar saving={saving} error={error} onCancel={onCancel} onSave={save} />
    </section>
  );
}
