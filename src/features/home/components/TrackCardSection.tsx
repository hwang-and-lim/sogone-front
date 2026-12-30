"use client";

import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { reportImpression } from "../api";
import type { RecommendationSection } from "../types";
import { SectionHeader } from "./SectionHeader";

/** SIMILAR_TO·GENRE: 가로 카드. 좁은 화면에서는 옆으로 넘겨 봐요 */
export function TrackCardSection({ section }: { section: RecommendationSection }) {
  const headingId = `section-${section.section}`;

  return (
    <section aria-labelledby={headingId}>
      <SectionHeader id={headingId} title={section.title} />
      <ul className="-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
        {section.items.map((item) => (
          <li key={item.impressionId} className="w-[130px] shrink-0 snap-start lg:w-auto">
            <Link
              href={`/tracks/${item.track.appleId}`}
              prefetch={false}
              onClick={() => reportImpression(item.impressionId, "CLICK")}
              title={item.reason}
              className="group block"
            >
              <Artwork
                seed={item.track.appleId}
                artworkUrl={item.track.artworkUrl}
                alt=""
                size={400}
                sizes="(min-width: 1024px) 110px, 130px"
                vinyl
              />
              <p className="mt-2 truncate text-[15px] font-medium text-ink group-hover:underline">{item.track.title}</p>
              <p className="truncate text-[13px] text-muted">{item.track.artistName}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
