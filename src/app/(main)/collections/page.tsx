import type { Metadata } from "next";
import { CollectionsView } from "@/features/collections/components/CollectionListViews";

export const metadata: Metadata = {
  title: "컬렉션",
};

export default function CollectionsPage() {
  return <CollectionsView />;
}
