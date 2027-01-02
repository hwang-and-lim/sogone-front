"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CheckIcon, PlusIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { RowsSkeleton } from "@/features/explore/components/items";
import { LoadError } from "@/features/explore/components/PagedList";
import { useAsync } from "@/hooks/useAsync";
import type { Track } from "@/lib/api/types";
import { collectionErrorMessage, createCollection, getMyCollections, setCollectionItem } from "../api";
import type { CollectionCard } from "../types";
import { CollectionForm } from "./CollectionForm";
import { CollectionCover } from "./parts";

type AddToCollectionModalProps = { open: boolean; track: Track; onClose: () => void };

/** 곡을 내 컬렉션에 담기 (디자인: dw-03-collection, dm-05-collection-sheet) */
export function AddToCollectionModal({ open, track, onClose }: AddToCollectionModalProps) {
  const [creating, setCreating] = useState(false);
  const close = () => {
    setCreating(false);
    onClose();
  };

  return (
    <Modal open={open} title={creating ? "새 컬렉션" : "컬렉션에 담기"} onClose={close}>
      {open && !creating && <CollectionPicker track={track} onCreate={() => setCreating(true)} onDone={close} />}
      {open && creating && (
        <CollectionForm
          note={`「${track.title}」이 첫 곡으로 담겨요`}
          submitLabel="만들고 담기"
          onSubmit={async (input) => {
            await createCollection(input, track);
            setCreating(false);
          }}
        />
      )}
    </Modal>
  );
}

type CollectionPickerProps = { track: Track; onCreate: () => void; onDone: () => void };

function CollectionPicker({ track, onCreate, onDone }: CollectionPickerProps) {
  const collections = useAsync(useCallback(() => getMyCollections(track.appleId), [track.appleId]));
  return (
    <>
      <div>
        <button type="button" onClick={onCreate} className="flex w-full items-center gap-4 py-2 text-left text-[15px] font-bold text-accent-strong hover:underline">
          <span className="glass grid size-[52px] shrink-0 place-items-center rounded-[10px]">
            <PlusIcon className="size-5" />
          </span>
          새 컬렉션 만들기
        </button>
        <div className="max-h-[min(360px,40dvh)] overflow-y-auto overscroll-contain">
          {collections.status === "loading" && <RowsSkeleton label="내 컬렉션을 불러오는 중" />}
          {collections.status === "error" && <LoadError message="내 컬렉션을 불러오지 못했어요." onRetry={collections.reload} />}
          <ul className="flex flex-col gap-0.5">
            {collections.data?.map((collection) => (
              <PickerRow key={collection.collectionId} collection={collection} track={track} />
            ))}
          </ul>
        </div>
      </div>
      <Button onClick={onDone}>완료</Button>
    </>
  );
}

function PickerRow({ collection, track }: { collection: CollectionCard; track: Track }) {
  const { collectionId, title, itemCount, isPublic, coverArtworkUrls, containsTrack = false } = collection;
  const [on, setOn] = useState(containsTrack);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 화면을 먼저 바꾸고, 실패하면 되돌려요
  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setOn(!on);
    try {
      await setCollectionItem(collectionId, track, !on);
    } catch (cause) {
      setOn(on);
      setError(collectionErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li>
      <button type="button" aria-pressed={on} aria-busy={busy || undefined} onClick={toggle} className="group flex w-full items-center gap-4 py-2 text-left">
        <CollectionCover seed={collectionId} urls={coverArtworkUrls} sizes="52px" className="size-[52px] shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold group-hover:underline">{title}</span>
          <span className="block text-[13px] text-ink-sub">
            {itemCount + Number(on) - Number(containsTrack)}곡{!isPublic && ", 나만 보기"}
          </span>
        </span>
        <span
          aria-hidden
          className={`mr-2 grid size-[26px] shrink-0 place-items-center rounded-full ${on ? "bg-accent text-white" : "border-[1.5px] border-ink/30"}`}
        >
          {on && <CheckIcon className="size-3.5" />}
        </span>
      </button>
      {error && (
        <p role="alert" className="pb-2 text-[13px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
    </li>
  );
}
