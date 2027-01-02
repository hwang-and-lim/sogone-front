"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { PlusIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { LoadError } from "@/features/explore/components/PagedList";
import { useAsync } from "@/hooks/useAsync";
import { createCollection, getMyCollections } from "../api";
import { CollectionForm } from "./CollectionForm";
import { CollectionGrid, CollectionGridSkeleton } from "./parts";

/** 내 컬렉션 (디자인: w-24-collections, m-24-collections) */
export function MyCollectionsView() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const collections = useAsync(useCallback(() => getMyCollections(), []));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/me" prefetch={false} className="flex h-12 min-w-12 items-center self-start text-[15px] text-ink-sub hover:text-ink">
          ← 마이
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div className="flex flex-col gap-3">
            <h1 className="text-[22px] font-extrabold tracking-tight sm:text-5xl sm:leading-tight">내 컬렉션</h1>
            <p className="text-[13px] text-ink-sub">곡을 내 기준으로 묶어 두고 공유할 수 있어요</p>
          </div>
          <Button onClick={() => setCreating(true)}>
            <PlusIcon className="size-[18px]" />새 컬렉션 만들기
          </Button>
        </div>
      </div>
      {collections.status === "loading" && <CollectionGridSkeleton />}
      {collections.status === "error" && <LoadError message="컬렉션을 불러오지 못했어요." onRetry={collections.reload} />}
      {collections.data?.length === 0 && <p className="py-4 text-[15px] text-ink-sub">아직 만든 컬렉션이 없어요. 좋아하는 곡을 주제별로 모아 보세요.</p>}
      {collections.data && collections.data.length > 0 && <CollectionGrid collections={collections.data} mine />}
      <Modal open={creating} title="새 컬렉션" onClose={() => setCreating(false)}>
        {creating && (
          <CollectionForm
            submitLabel="만들기"
            onSubmit={async (input) => {
              const { collectionId } = await createCollection(input);
              setCreating(false);
              router.push(`/collections/${collectionId}`);
            }}
          />
        )}
      </Modal>
    </div>
  );
}
