import type { Metadata } from "next";
import { BlockedListView } from "@/features/moderation/components/BlockedListView";

export const metadata: Metadata = {
  title: "차단 목록",
};

export default function BlockedUsersPage() {
  return <BlockedListView />;
}
