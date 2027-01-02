"use client";

import { useCallback } from "react";
import { DetailError } from "@/components/ui/DetailError";
import { useAsync } from "@/hooks/useAsync";
import { getTag, getTagTracks } from "../api";
import type { TagTrack } from "../types";
import { RowsSkeleton, TrackRow } from "./items";
import { PagedList } from "./PagedList";

/** 태그의 곡 모아 보기 */
export function TagView({ tagId }: { tagId: string }) {
  const tag = useAsync(useCallback(() => getTag(tagId), [tagId]));
  const fetchPage = useCallback((page: number) => getTagTracks(tagId, page), [tagId]);

  if (tag.status === "loading") return <RowsSkeleton label="태그를 불러오는 중" />;
  if (tag.status === "error") {
    return (
      <DetailError error={tag.error} notFoundCode="TAG_NOT_FOUND" notFoundTitle="없거나 볼 수 없는 태그예요" failedTitle="태그를 불러오지 못했어요" />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="text-[22px] font-extrabold tracking-tight break-all sm:text-5xl sm:leading-tight">#{tag.data.name}</h1>
        <p className="text-[13px] text-ink-sub">이 태그를 단 사람이 많은 곡부터 보여 드려요</p>
      </div>
      <PagedList<TagTrack>
        fetchPage={fetchPage}
        getKey={(item) => item.track.appleId}
        renderItem={({ track, rating, tagCount }) => (
          <TrackRow key={track.appleId} track={track} rating={rating} note={`${tagCount.toLocaleString("ko-KR")}명이 태그`} />
        )}
        listClassName="flex flex-col gap-0.5 divide-y divide-line"
        errorMessage={() => "곡을 불러오지 못했어요. 잠시 후 다시 시도해 주세요."}
        empty={<p className="py-4 text-[15px] text-ink-sub">이 태그가 붙은 곡이 아직 없어요.</p>}
      />
    </div>
  );
}
