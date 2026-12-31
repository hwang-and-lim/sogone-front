import type { Metadata } from "next";
import { ExploreView } from "@/features/explore/components/ExploreView";

export const metadata: Metadata = {
  title: "탐색",
};

export default function ExplorePage() {
  return <ExploreView />;
}
