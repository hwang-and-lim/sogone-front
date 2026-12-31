"use client";

import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { RatingBadge } from "@/components/ui/RatingBadge";
import { reportImpression } from "../api";
import type { RecommendationSection } from "../types";
import { SectionHeader } from "./SectionHeader";

/** FOR_YOU: 2열 리스트 */
export function ForYouSection({ section }: { section: RecommendationSection }) {
  const headingId = `section-${section.section}`;

  return (
    <section aria-labelledby={headingId}>
      <SectionHeader id={headingId} title={section.title} />
      <ul className="grid gap-x-6 md:grid-cols-2">
        {section.items.map((item) => (
          <li key={item.impressionId} className="border-t border-dashed border-line md:border-solid">
            <Link
              href={`/tracks/${item.track.appleId}`}
              prefetch={false}
              onClick={() => reportImpression(item.impressionId, "CLICK")}
              title={item.reason}
              className="group flex items-center gap-4 py-2"
            >
              <div className="w-12 shrink-0 md:w-[66px]">
                <Artwork
                  seed={item.track.appleId}
                  artworkUrl={item.track.artworkUrl}
                  alt=""
                  size={160}
                  sizes="56px"
                  vinyl
                  // 좁은 화면에서는 표지만 보여요
                  className="max-md:mr-0 max-md:[&>[data-vinyl]]:hidden"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-medium text-ink group-hover:underline">{item.track.title}</p>
                <p className="truncate text-[13px] text-muted">{item.track.artistName}</p>
              </div>
              <RatingBadge rating={item.rating} className="text-[15px] text-ink" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
