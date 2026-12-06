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
      <ul className="grid gap-x-8 md:grid-cols-2">
        {section.items.map((item) => (
          <li key={item.impressionId} className="border-t border-line">
            <Link
              href={`/tracks/${item.track.appleId}`}
              prefetch={false}
              onClick={() => reportImpression(item.impressionId, "CLICK")}
              title={item.reason}
              className="group flex items-center gap-4 py-2"
            >
              <div className="w-[56px] shrink-0">
                <Artwork
                  seed={item.track.appleId}
                  artworkUrl={item.track.artworkUrl}
                  alt=""
                  size={160}
                  sizes="48px"
                  vinyl
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink group-hover:underline">{item.track.title}</p>
                <p className="truncate text-[13px] text-muted">{item.track.artistName}</p>
              </div>
              <RatingBadge rating={item.rating} className="text-sm text-ink" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
