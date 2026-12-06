"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { AmbientBackground } from "@/components/ui/AmbientBackground";
import { ApiError } from "@/lib/api/client";
import { useAsync } from "@/hooks/useAsync";
import { addToWishlist, getHome, removeFromWishlist, reportImpression } from "../api";
import type { HomeResponse, RecommendationItem } from "../types";
import { CommunitySection } from "./CommunitySection";
import { ForYouSection } from "./ForYouSection";
import { Greeting } from "./Greeting";
import { HomeSkeleton } from "./HomeSkeleton";
import { TodayHero } from "./TodayHero";
import { TrackCardSection } from "./TrackCardSection";

export function HomeContent() {
  const home = useAsync(getHome);

  if (home.status === "loading") return <HomeSkeleton />;
  if (home.status === "error") return <HomeError error={home.error} />;
  return <HomeView data={home.data} />;
}

function HomeView({ data }: { data: HomeResponse }) {
  const wishlist = useWishlist(data);
  const today = data.today.items[0];
  const backgroundTracks = [...data.today.items, ...data.sections.flatMap((s) => s.items)].map((i) => i.track);

  return (
    <div className="flex flex-col gap-10 sm:gap-14">
      <AmbientBackground tracks={backgroundTracks} />
      <Greeting nickname={data.greeting.nickname} ratingCount={data.greeting.ratingCount} />

      {today && (
        <TodayHero
          item={today}
          inWishlist={wishlist.has(today)}
          onToggleWishlist={() => wishlist.toggle(today)}
        />
      )}

      {data.preparing ? (
        <PreparingNotice />
      ) : (
        data.sections.map((section) =>
          section.section === "FOR_YOU" ? (
            <ForYouSection key={section.section} section={section} />
          ) : (
            <TrackCardSection key={section.section} section={section} />
          ),
        )
      )}

      {data.community.posts.length > 0 && (
        <CommunitySection title={data.community.title} posts={data.community.posts.slice(0, 3)} />
      )}
    </div>
  );
}

/** 들어볼래요 상태. 화면을 먼저 바꾸고, 요청이 실패하면 되돌려요 */
function useWishlist(data: HomeResponse) {
  const [saved, setSaved] = useState(() => {
    const items = [...data.today.items, ...data.sections.flatMap((s) => s.items)];
    return new Set(items.filter((i) => i.inWishlist).map((i) => i.track.appleId));
  });

  const update = (appleId: string, add: boolean) =>
    setSaved((prev) => {
      const next = new Set(prev);
      if (add) next.add(appleId);
      else next.delete(appleId);
      return next;
    });

  const toggle = useCallback(
    async (item: RecommendationItem) => {
      const { appleId } = item.track;
      const add = !saved.has(appleId);
      update(appleId, add);
      try {
        if (add) {
          await addToWishlist(appleId);
          reportImpression(item.impressionId, "WISHLIST");
        } else {
          await removeFromWishlist(appleId);
        }
      } catch {
        update(appleId, !add);
      }
    },
    [saved],
  );

  return { has: (item: RecommendationItem) => saved.has(item.track.appleId), toggle };
}

function PreparingNotice() {
  return (
    <section className="glass-card rounded-[20px] px-6 py-12 text-center">
      <p className="text-lg font-bold text-ink">취향 분석 중...</p>
      <p className="mt-2 text-sm text-ink-sub">평가한 곡을 바탕으로 추천을 준비하고 있어요. 잠시 후 다시 확인해 주세요.</p>
    </section>
  );
}

function HomeError({ error }: { error: unknown }) {
  if (error instanceof ApiError && error.code === "NOT_ONBOARDED") {
    return (
      <section className="py-24 text-center">
        <p className="text-xl font-bold text-ink">좋아하는 음악을 먼저 알려주세요</p>
        <p className="mt-2 text-ink-sub">몇 곡만 고르면 취향에 맞는 곡을 추천해 드려요.</p>
        <Link
          href="/onboarding"
          className="mt-6 inline-flex h-12 items-center rounded-full bg-accent px-6 font-bold text-white"
        >
          취향 고르러 가기
        </Link>
      </section>
    );
  }

  return (
    <section className="py-24 text-center">
      <p className="text-xl font-bold text-ink">홈을 불러오지 못했어요</p>
      <p className="mt-2 text-ink-sub">잠시 후 다시 시도해 주세요.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-6 inline-flex h-12 items-center rounded-full bg-accent px-6 font-bold text-white"
      >
        다시 시도
      </button>
    </section>
  );
}
