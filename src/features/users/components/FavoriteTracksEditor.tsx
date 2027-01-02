"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { EditBar } from "@/components/ui/EditBar";
import { PlusIcon } from "@/components/ui/icons";
import { MusicPickerModal } from "@/features/community/components/MusicPickerModal";
import { TrackOrderList } from "@/features/tracks/components/TrackOrderList";
import type { Track } from "@/lib/api/types";
import { saveFavoriteTracks } from "../api";
import { MAX_FAVORITE_TRACKS } from "../types";

type FavoriteTracksEditorProps = { initial: Track[]; onCancel: () => void; onSaved: () => void };

/** 인생곡을 고르고 순서를 정해요. 저장을 눌러야 바뀌어요 */
export function FavoriteTracksEditor({ initial, onCancel, onSaved }: FavoriteTracksEditorProps) {
  const [tracks, setTracks] = useState(initial);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await saveFavoriteTracks(tracks);
      onSaved();
    } catch {
      setError("저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <p aria-live="polite" className="text-[13px] text-ink-sub">
          {tracks.length} / {MAX_FAVORITE_TRACKS}곡
        </p>
        <Button variant="glass" onClick={() => setPicking(true)} disabled={saving} className="font-semibold">
          <PlusIcon className="size-4" />곡 추가
        </Button>
      </div>
      <TrackOrderList tracks={tracks} onChange={setTracks} disabled={saving} />
      {tracks.length === 0 && (
        <p className="text-[15px] text-ink-sub">{initial.length > 0 ? "저장하면 인생곡이 모두 빠져요." : "곡 추가를 눌러 인생곡을 골라 주세요."}</p>
      )}
      <EditBar saving={saving} error={error} onCancel={onCancel} onSave={save} />
      <MusicPickerModal
        open={picking}
        onClose={() => setPicking(false)}
        picked={tracks.map((track) => ({ kind: "TRACK", track }))}
        onChange={(picked) => setTracks(picked.flatMap((item) => (item.kind === "TRACK" ? [item.track] : [])))}
        max={MAX_FAVORITE_TRACKS}
        tracksOnly
        countLabel="인생곡"
      />
    </div>
  );
}
