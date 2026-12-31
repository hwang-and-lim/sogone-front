import type { Metadata } from "next";
import { MyCollectionsView } from "@/features/collections/components/MyCollectionsView";

export const metadata: Metadata = {
  title: "내 컬렉션",
};

export default function MyCollectionsPage() {
  return <MyCollectionsView />;
}
