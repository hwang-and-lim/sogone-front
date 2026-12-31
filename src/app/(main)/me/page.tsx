import type { Metadata } from "next";
import { ProfileView } from "@/features/users/components/ProfileView";

export const metadata: Metadata = {
  title: "마이",
};

export default function MePage() {
  return <ProfileView user="me" />;
}
