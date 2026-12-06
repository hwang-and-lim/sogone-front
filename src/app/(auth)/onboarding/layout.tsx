import { AuthGuard } from "@/components/layout/AuthGuard";

/** 온보딩은 가입·로그인한 사용자만 들어올 수 있어요 */
export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>;
}
