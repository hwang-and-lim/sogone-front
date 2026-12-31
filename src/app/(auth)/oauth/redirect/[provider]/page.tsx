import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginProgress } from "@/features/auth/components/LoginProgress";
import { SocialCallback } from "@/features/auth/components/SocialCallback";

export const metadata: Metadata = {
  title: "로그인",
  robots: { index: false },
};

/** 카카오·Google 로그인 후 돌아오는 주소 (/oauth/redirect/kakao, /oauth/redirect/google) */
export default function OAuthRedirectPage({ params }: PageProps<"/oauth/redirect/[provider]">) {
  return (
    <Suspense fallback={<LoginProgress />}>
      {params.then(({ provider }) => (
        <SocialCallback provider={provider} />
      ))}
    </Suspense>
  );
}
