"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { DetailError } from "@/components/ui/DetailError";
import { PlusIcon, SortIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { ShareButton } from "@/components/ui/ShareButton";
import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { DeleteModal } from "@/features/community/components/DeleteModal";
import { RowsSkeleton } from "@/features/explore/components/items";
import { MoreMenu } from "@/features/moderation/components/MoreMenu";
import { showReported, useHiddenBy } from "@/features/moderation/hidden";
import { PreviewButton } from "@/features/player/PreviewButton";
import { ScoreBadge } from "@/features/users/components/parts";
import { useAsync } from "@/hooks/useAsync";
import { deleteCollection, getCollection, updateCollection } from "../api";
import { type CollectionDetail, type CollectionItem, MAX_ITEMS } from "../types";
import { AddTracksModal } from "./AddTracksModal";
import { CollectionForm } from "./CollectionForm";
import { ItemEditor } from "./ItemEditor";
import { CollectionCover, visibilityLabel } from "./parts";

/** 컬렉션 상세 */
export function CollectionDetailView({ id }: { id: string }) {
  const collection = useAsync(useCallback(() => getCollection(id), [id]));
  const by = useHiddenBy()("COLLECTION", Number(id), collection.data?.user.userId);

  if (collection.status === "loading") return <CollectionSkeleton />;
  if (collection.status === "error") {
    return (
      <DetailError
        error={collection.error}
        notFoundCode="COLLECTION_NOT_FOUND"
        notFoundTitle="지워졌거나 볼 수 없는 컬렉션이에요"
        failedTitle="컬렉션을 불러오지 못했어요"
      />
    );
  }
  if (by) {
    return (
      <section className="flex min-h-80 flex-col items-center justify-center gap-6 text-center">
        <p className="text-[22px] font-bold">{by === "REPORT" ? "신고해서 숨긴 컬렉션이에요" : "차단한 사용자의 컬렉션이에요"}</p>
        {by === "REPORT" && (
          <Button variant="paper" onClick={() => showReported("COLLECTION", Number(id))}>
            다시 보기
          </Button>
        )}
      </section>
    );
  }
  return <Collection collection={collection.data} onChanged={collection.reload} />;
}

type OpenModal = "add" | "edit" | "delete" | null;

function Collection({ collection, onChanged }: { collection: CollectionDetail; onChanged: () => void }) {
  const { collectionId, title, description, isPublic, user, isMine, items } = collection;
  const router = useRouter();
  const [modal, setModal] = useState<OpenModal>(null);
  const [arranging, setArranging] = useState(false);
  const close = () => setModal(null);

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8">
      <header className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <CollectionCover seed={collectionId} urls={items.slice(0, 4).map(({ track }) => track.artworkUrl)} sizes="180px" className="w-[140px] shrink-0 sm:w-[180px]" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h1 className="text-[22px] leading-snug font-extrabold tracking-tight break-words">{title}</h1>
            {description && <p className="text-[15px] break-words whitespace-pre-line text-ink-sub">{description}</p>}
            <p className="text-[13px] text-ink-sub">
              {items.length}곡{isMine && `, ${visibilityLabel(isPublic)}`}
            </p>
            <div className="flex items-center justify-between gap-4">
              <Link href={`/users/${user.userId}`} prefetch={false} className="group flex min-h-12 min-w-0 items-center gap-2">
                <UserAvatar user={user} className="size-8 text-[13px]" />
                <span className="truncate text-[15px] font-semibold group-hover:underline">{user.nickname}</span>
              </Link>
              <MoreMenu target={{ type: "COLLECTION", id: collectionId, user, preview: title }} />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isMine && !arranging && (
            <>
              <Button onClick={() => setModal("add")} disabled={items.length >= MAX_ITEMS}>
                <PlusIcon className="size-[18px]" />곡 추가
              </Button>
              {items.length > 0 && (
                <Button variant="paper" onClick={() => setArranging(true)}>
                  <SortIcon className="size-[18px]" />
                  곡 정리
                </Button>
              )}
              <TextButton onClick={() => setModal("edit")}>고치기</TextButton>
              <TextButton onClick={() => setModal("delete")}>지우기</TextButton>
            </>
          )}
          {isPublic && !arranging && <ShareButton title={title} />}
        </div>
      </header>

      {arranging ? (
        <ItemEditor
          collectionId={collectionId}
          items={items}
          onCancel={() => {
            setArranging(false);
            // 일부만 저장됐을 수 있어서 다시 불러와요
            onChanged();
          }}
          onSaved={() => {
            setArranging(false);
            onChanged();
          }}
        />
      ) : (
        <section aria-label="담긴 곡">
          {items.length === 0 ? (
            <p className="py-4 text-[15px] text-ink-sub">{isMine ? "아직 담은 곡이 없어요. 곡 추가를 눌러 담아 보세요." : "아직 담긴 곡이 없어요."}</p>
          ) : (
            <ol className="flex flex-col gap-0.5">
              {items.map((item) => (
                <ItemRow key={item.track.appleId} item={item} />
              ))}
            </ol>
          )}
        </section>
      )}

      <AddTracksModal
        open={modal === "add"}
        collectionId={collectionId}
        tracks={items.map(({ track }) => track)}
        onClose={() => {
          close();
          onChanged();
        }}
      />
      <Modal open={modal === "edit"} title="컬렉션 고치기" onClose={close}>
        {modal === "edit" && (
          <CollectionForm
            initial={{ title, description: description ?? "", isPublic }}
            submitLabel="저장"
            onSubmit={async (input) => {
              await updateCollection(collectionId, input);
              close();
              onChanged();
            }}
          />
        )}
      </Modal>
      <DeleteModal
        open={modal === "delete"}
        title="컬렉션 지우기"
        message="이 컬렉션을 지울까요? 담은 곡의 별점과 리뷰는 그대로 남고, 컬렉션은 되돌릴 수 없어요."
        onClose={close}
        onDelete={async () => {
          await deleteCollection(collectionId);
          router.replace("/me/collections");
        }}
      />
    </div>
  );
}

function TextButton({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} className="h-12 min-w-12 px-2 text-[13px] text-ink-sub hover:text-ink">
      {children}
    </button>
  );
}

function ItemRow({ item: { track, rating, myScore } }: { item: CollectionItem }) {
  return (
    <li className="flex items-center gap-2">
      <Link href={`/tracks/${track.appleId}`} prefetch={false} className="group flex min-w-0 flex-1 items-center gap-4 py-2">
        <Artwork seed={track.appleId} artworkUrl={track.artworkUrl} alt="" sizes="56px" className="w-12 shrink-0 sm:w-14" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium group-hover:underline">{track.title}</span>
          <span className="block truncate text-[13px] text-ink-sub">
            {track.artistName}
            {rating?.average != null && `, 평균 ${rating.average.toFixed(1)}`}
          </span>
        </span>
        {myScore !== null && <ScoreBadge score={myScore} />}
      </Link>
      {/* 서버의 화면 종류에 컬렉션이 없어서, 사용자가 모은 곡이라는 뜻이 가장 가까운 값을 보내요 */}
      <PreviewButton track={track} screen="COMMUNITY" />
    </li>
  );
}

export function CollectionSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8">
      <SkeletonGroup label="컬렉션을 불러오는 중" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <SkeletonBox className="aspect-square w-[140px] shrink-0 rounded-cover sm:w-[180px]" />
        <div className="flex flex-1 flex-col gap-2">
          <SkeletonBox className="h-9 w-3/4 rounded" />
          <SkeletonBox className="h-4 w-1/2 rounded" />
          <SkeletonBox className="h-8 w-32 rounded" />
        </div>
      </SkeletonGroup>
      <RowsSkeleton label="담긴 곡을 불러오는 중" />
    </div>
  );
}
