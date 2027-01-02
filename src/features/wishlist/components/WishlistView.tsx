"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Tabs } from "@/components/ui/Tabs";
import { BookmarkIcon } from "@/components/ui/icons";
import { PagedList } from "@/features/explore/components/PagedList";
import { PreviewButton } from "@/features/player/PreviewButton";
import { setWishlist } from "@/features/tracks/api";
import { ScoreBadge } from "@/features/users/components/parts";
import { getWishlist } from "../api";
import type { WishlistFilter, WishlistItem } from "../types";

const FILTERS: { value: WishlistFilter; label: string }[] = [
  { value: "UNRATED", label: "평가 전" },
  { value: "RATED", label: "평가한 곡" },
  { value: "ALL", label: "전체" },
];

const EMPTY: Record<WishlistFilter, string> = {
  UNRATED: "평가를 기다리는 곡이 없어요. 마음에 드는 곡에서 들어볼래요를 눌러 담아 보세요.",
  RATED: "담은 곡 중에 평가한 곡이 아직 없어요.",
  ALL: "아직 담은 곡이 없어요. 마음에 드는 곡에서 들어볼래요를 눌러 담아 보세요.",
};

const SOURCES: Record<NonNullable<WishlistItem["source"]>, string> = {
  RECOMMENDATION: "추천에서 담음",
  COMMUNITY: "커뮤니티에서 담음",
  AUTO_OUTBOUND: "다른 앱에서 들으며 담음",
};

/** 들어볼래요에 담은 곡 (디자인: w-23-wishlist) */
export function WishlistView() {
  const [filter, setFilter] = useState<WishlistFilter>("UNRATED");
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="text-[22px] font-extrabold tracking-tight sm:text-5xl sm:leading-tight">들어볼래요</h1>
        <p className="text-[15px] text-ink-sub">들어 본 곡에 별점을 남기면 평가 전 목록에서 빠져요.</p>
      </div>
      <Tabs label="평가 여부" options={FILTERS} value={filter} onChange={setFilter} />
      <WishlistPages key={filter} filter={filter} />
    </div>
  );
}

function WishlistPages({ filter }: { filter: WishlistFilter }) {
  // 뺀 곡도 바로 없애지 않아요. 잘못 눌렀을 때 다시 담을 수 있게요
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());

  const change = (appleId: string, inWishlist: boolean) =>
    setRemoved((prev) => {
      const next = new Set(prev);
      if (inWishlist) next.delete(appleId);
      else next.add(appleId);
      return next;
    });

  return (
    <PagedList<WishlistItem>
      fetchPage={useCallback((page: number) => getWishlist(filter, page), [filter])}
      getKey={(item) => item.track.appleId}
      renderItem={(item) => (
        <WishlistRow
          key={item.track.appleId}
          item={item}
          inWishlist={!removed.has(item.track.appleId)}
          onChange={(inWishlist) => change(item.track.appleId, inWishlist)}
        />
      )}
      listClassName="flex flex-col gap-0.5"
      empty={<p className="py-4 text-[15px] text-ink-sub">{EMPTY[filter]}</p>}
      errorMessage={() => "담은 곡을 불러오지 못했어요. 다시 시도해 주세요."}
      header={(first) =>
        first.totalElements > 0 && (
          <p className="text-[13px] text-ink-sub">{Math.max(0, first.totalElements - removed.size).toLocaleString("ko-KR")}곡, 최근 담은 순</p>
        )
      }
    />
  );
}

type WishlistRowProps = { item: WishlistItem; inWishlist: boolean; onChange: (inWishlist: boolean) => void };

function WishlistRow({ item, inWishlist, onChange }: WishlistRowProps) {
  const { track, source, myScore } = item;
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // 화면을 먼저 바꾸고, 실패하면 되돌려요
  const toggle = async () => {
    const next = !inWishlist;
    setBusy(true);
    setFailed(false);
    onChange(next);
    try {
      await setWishlist(track.appleId, next);
    } catch {
      onChange(!next);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li>
      <div className="flex items-center gap-2">
        <Link
          href={`/tracks/${track.appleId}`}
          prefetch={false}
          className={`group flex min-w-0 flex-1 items-center gap-4 py-2 transition ${inWishlist ? "" : "opacity-50"}`}
        >
          <div className="w-16 shrink-0">
            <Artwork seed={track.appleId} artworkUrl={track.artworkUrl} alt="" sizes="56px" vinyl />
          </div>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-medium group-hover:underline">{track.title}</span>
            <span className="block truncate text-[13px] text-ink-sub">{track.artistName}</span>
            {source && <span className="block truncate text-[13px] text-ink-sub">{SOURCES[source]}</span>}
          </span>
          {myScore !== null && <ScoreBadge score={myScore} />}
        </Link>
        <PreviewButton track={track} screen="WISHLIST" />
        <button
          type="button"
          onClick={toggle}
          disabled={busy}
          aria-pressed={inWishlist}
          aria-label={`${track.title} 들어볼래요`}
          className="grid size-12 shrink-0 place-items-center rounded-full hover:bg-ink/5"
        >
          <BookmarkIcon filled={inWishlist} className={`size-5 ${inWishlist ? "text-accent" : "text-ink-sub"}`} />
        </button>
      </div>
      {failed && (
        <p role="alert" className="pb-2 text-right text-[13px] font-semibold text-accent-strong">
          저장하지 못했어요. 다시 눌러 주세요.
        </p>
      )}
    </li>
  );
}
