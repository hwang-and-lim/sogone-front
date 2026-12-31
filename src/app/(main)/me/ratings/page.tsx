import type { Metadata } from "next";
import { RatingsView } from "@/features/users/components/RatingsView";

export const metadata: Metadata = {
  title: "내 평가",
};

export default function MyRatingsPage() {
  return <RatingsView user="me" />;
}
