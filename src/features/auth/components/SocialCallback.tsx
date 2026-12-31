"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { socialLogin } from "../api";
import { authErrorMessage } from "../errors";
import { consumeState, redirectUri } from "../social";

const NAMES = { kakao: "카카오", google: "Google" } as const;
type RedirectProvider = keyof typeof NAMES;

class CallbackError extends Error {}

/** 카카오·Google 로그인을 마치고 돌아온 화면. 받은 값을 소곤 서버에 보내고 홈이나 온보딩으로 보내요 */
export function SocialCallback({ provider }: { provider: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  // 인가 코드는 한 번만 쓸 수 있어서, 개발 모드에서 effect가 두 번 돌아도 한 번만 보내요
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    readCallback(provider)
      .then((credential) => socialLogin(credential.provider, credential))
      .then(({ isNewUser }) => router.replace(isNewUser ? "/onboarding" : "/"))
      .catch((caught: unknown) => {
        setError(caught instanceof CallbackError ? caught.message : authErrorMessage(caught));
      });
  }, [provider, router]);

  if (error) {
    return (
      <div className="mx-auto flex min-h-80 max-w-[400px] flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-xl font-bold">로그인하지 못했어요</h1>
        <p role="alert" className="text-sm text-ink-sub">
          {error}
        </p>
        <Link
          href="/login"
          className="mt-4 inline-flex h-[52px] items-center rounded-full bg-accent px-6 text-[15px] font-bold text-white"
        >
          로그인 화면으로
        </Link>
      </div>
    );
  }

  return (
    <div role="status" aria-label="로그인하는 중" className="flex min-h-80 flex-col items-center justify-center gap-4">
      <span className="size-6 animate-spin rounded-full border-2 border-ink/15 border-t-accent" />
      <p className="text-sm text-ink-sub">로그인하는 중이에요</p>
    </div>
  );
}

/** 주소에서 결과를 꺼내고, 토큰이 주소창·기록에 남지 않게 지워요 */
async function readCallback(provider: string) {
  if (!(provider in NAMES)) throw new CallbackError("지원하지 않는 로그인 방법이에요.");
  const name = NAMES[provider as RedirectProvider];

  // 카카오는 ?code=, Google(id_token)은 #id_token= 으로 돌아와요
  const params = new URLSearchParams(provider === "google" ? window.location.hash.slice(1) : window.location.search);
  window.history.replaceState(null, "", window.location.pathname);

  const failure = params.get("error");
  if (failure) {
    const cancelled = failure === "access_denied";
    throw new CallbackError(cancelled ? `${name} 로그인을 취소했어요.` : `${name} 로그인 중에 문제가 생겼어요.`);
  }
  if (!consumeState(provider as RedirectProvider, params.get("state"))) {
    throw new CallbackError("로그인 요청이 만료됐어요. 처음부터 다시 시도해 주세요.");
  }

  if (provider === "kakao") {
    const code = params.get("code");
    if (!code) throw new CallbackError(`${name} 로그인 결과를 받지 못했어요.`);
    return { provider: "kakao" as const, code, redirectUri: redirectUri("kakao") };
  }
  const token = params.get("id_token");
  if (!token) throw new CallbackError(`${name} 로그인 결과를 받지 못했어요.`);
  return { provider: "google" as const, token };
}
