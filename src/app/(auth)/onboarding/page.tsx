import type { Metadata } from "next";
import { OnboardingFlow } from "@/features/onboarding/components/OnboardingFlow";

export const metadata: Metadata = {
  title: "취향 고르기",
};

export default function OnboardingPage() {
  return <OnboardingFlow />;
}
