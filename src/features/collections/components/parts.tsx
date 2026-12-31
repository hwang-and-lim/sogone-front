"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CoverSkeletons } from "@/components/ui/Skeleton";
import { useHiddenBy } from "@/features/moderation/hidden";
import { ARTWORK_QUALITY, artworkSrc, fallbackGradient } from "@/lib/artwork";
import type { CollectionCard } from "../types";

export const COLLECTION_GRID = "grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5";

type CollectionCoverProps = { seed: number; urls: (string | null)[]; sizes: string; className?: string };

/** 4곡이 넘으면 앞 4곡의 표지를 2×2로, 아니면 첫 곡의 표지만 보여 줘요 */
export function CollectionCover({ seed, urls, sizes, className = "" }: CollectionCoverProps) {
  const shown = urls.length >= 4 ? urls.slice(0, 4) : urls.slice(0, 1);
  return (
    <div
      aria-hidden
      className={`grid aspect-square overflow-hidden rounded-md ${shown.length === 4 ? "grid-cols-2" : ""} ${className}`}
      style={shown.length === 0 ? { background: fallbackGradient(`collection:${seed}`) } : undefined}
    >
      {shown.map((url, index) => {
        const src = artworkSrc(url);
        return (
          <div key={index} className="relative bg-artwork" style={src ? undefined : { background: fallbackGradient(`${seed}:${index}`) }}>
            {src && <Image src={src} alt="" fill sizes={sizes} quality={ARTWORK_QUALITY} className="object-cover" />}
          </div>
        );
      })}
    </div>
  );
}

export const visibilityLabel = (isPublic: boolean) => (isPublic ? "전체 공개" : "나만 보기");

type CollectionTileProps = { collection: CollectionCard; /** 만든 사람 대신 공개 여부를 보여 줘요 */ mine?: boolean };

export function CollectionTile({ collection, mine = false }: CollectionTileProps) {
  const { collectionId, title, itemCount, isPublic, user, coverArtworkUrls } = collection;
  return (
    <li className="min-w-0">
      <Link href={`/collections/${collectionId}`} prefetch={false} className="group block">
        <CollectionCover seed={collectionId} urls={coverArtworkUrls} sizes="(min-width: 640px) 200px, 45vw" />
        <p className="mt-2 truncate text-base font-semibold group-hover:underline">{title}</p>
        <p className="truncate text-[13px] text-ink-sub">
          {itemCount}곡, {mine ? visibilityLabel(isPublic) : user.nickname}
        </p>
      </Link>
    </li>
  );
}

type CollectionGridProps = { collections: CollectionCard[]; mine?: boolean; children?: ReactNode };

/** 신고했거나 차단한 사용자의 컬렉션은 빼요 */
export function CollectionGrid({ collections, mine, children }: CollectionGridProps) {
  const hiddenBy = useHiddenBy();
  return (
    <ul className={COLLECTION_GRID}>
      {collections
        .filter(({ collectionId, user }) => !hiddenBy("COLLECTION", collectionId, user.userId))
        .map((collection) => (
          <CollectionTile key={collection.collectionId} collection={collection} mine={mine} />
        ))}
      {children}
    </ul>
  );
}

export function CollectionGridSkeleton({ count = 5 }: { count?: number }) {
  return <CoverSkeletons label="컬렉션을 불러오는 중" count={count} className={COLLECTION_GRID} />;
}
