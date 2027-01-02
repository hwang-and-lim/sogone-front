"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { SelectMenu } from "@/components/ui/SelectMenu";
import { SectionHeader } from "@/features/home/components/SectionHeader";
import { PagedList } from "@/features/explore/components/PagedList";
import { ProfileSection } from "@/features/users/components/parts";
import { useAsync } from "@/hooks/useAsync";
import { getCollections, getUserCollections } from "../api";
import type { CollectionCard, CollectionSort } from "../types";
import { CollectionGrid, CollectionGridSkeleton } from "./parts";

const SORTS: { value: CollectionSort; label: string }[] = [
  { value: "POPULAR", label: "인기순" },
  { value: "LATEST", label: "최신순" },
];
const PREVIEW_COUNT = 5;

/** 공개 컬렉션 둘러보기 */
export function CollectionsView() {
  const [sort, setSort] = useState<CollectionSort>("POPULAR");
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[22px] font-extrabold tracking-tight sm:text-5xl sm:leading-tight">컬렉션</h1>
        <SelectMenu label="정렬" options={SORTS} value={sort} onChange={setSort} />
      </div>
      <CollectionPages key={sort} fetchPage={useCallback((page: number) => getCollections(sort, page), [sort])} empty="아직 공개된 컬렉션이 없어요." />
    </div>
  );
}

/** 다른 사용자의 공개 컬렉션 */
export function UserCollectionsView({ userId }: { userId: string }) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link href={`/users/${userId}`} prefetch={false} className="flex h-12 min-w-12 items-center self-start text-[15px] text-ink-sub hover:text-ink">
          ← 프로필
        </Link>
        <h1 className="text-[22px] font-extrabold tracking-tight sm:text-5xl sm:leading-tight">컬렉션</h1>
      </div>
      <CollectionPages fetchPage={useCallback((page: number) => getUserCollections(Number(userId), page), [userId])} empty="공개한 컬렉션이 없어요." />
    </div>
  );
}

function CollectionPages({ fetchPage, empty }: { fetchPage: Parameters<typeof PagedList<CollectionCard>>[0]["fetchPage"]; empty: string }) {
  return (
    <PagedList<CollectionCard>
      fetchPage={fetchPage}
      getKey={(collection) => collection.collectionId}
      renderList={(collections) => <CollectionGrid collections={collections} />}
      empty={<p className="py-4 text-[15px] text-ink-sub">{empty}</p>}
      errorMessage={() => "컬렉션을 불러오지 못했어요. 다시 시도해 주세요."}
      skeleton={<CollectionGridSkeleton />}
    />
  );
}

/** 탐색의 인기 컬렉션. 아직 없으면 섹션을 숨겨요 */
export function PopularCollections() {
  const collections = useAsync(useCallback(() => getCollections("POPULAR", 0, PREVIEW_COUNT), []));
  if (collections.status === "error" || collections.data?.content.length === 0) return null;
  return (
    <section aria-labelledby="explore-collections">
      <SectionHeader id="explore-collections" title="인기 컬렉션" moreHref="/collections" />
      {collections.data ? <CollectionGrid collections={collections.data.content} /> : <CollectionGridSkeleton count={PREVIEW_COUNT} />}
    </section>
  );
}

/** 프로필의 컬렉션. 다른 사람이 공개한 것이 없으면 섹션을 숨겨요 */
export function ProfileCollections({ userId, isMe }: { userId: number; isMe: boolean }) {
  const collections = useAsync(useCallback(() => getUserCollections(userId, 0, PREVIEW_COUNT), [userId]));
  const isEmpty = collections.data?.content.length === 0;
  if (!isMe && (collections.status === "error" || isEmpty)) return null;
  return (
    <ProfileSection id="collections" title={isMe ? "내 컬렉션" : "컬렉션"} moreHref={isMe ? "/me/collections" : `/users/${userId}/collections`}>
      {collections.status === "loading" && <CollectionGridSkeleton count={PREVIEW_COUNT} />}
      {collections.status === "error" && <p className="py-4 text-[15px] text-ink-sub">컬렉션을 불러오지 못했어요. 더보기에서 다시 볼 수 있어요.</p>}
      {isEmpty && <p className="py-4 text-[15px] text-ink-sub">아직 만든 컬렉션이 없어요. 더보기를 눌러 만들어 보세요.</p>}
      {collections.data && !isEmpty && <CollectionGrid collections={collections.data.content} mine={isMe} />}
    </ProfileSection>
  );
}
