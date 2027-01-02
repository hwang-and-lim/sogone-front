"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MailIcon } from "@/components/ui/icons";
import { Spinner } from "@/components/ui/Spinner";
import { USE_MOCK } from "@/lib/api/client";
import { socialLogin } from "../api";
import { authErrorMessage } from "../errors";
import { isSocialConfigured, signInWithApple, startGoogleLogin, startKakaoLogin, type SocialProvider } from "../social";
import { EmailAuthModal, type EmailAuthMode } from "./EmailAuthModal";

const PROVIDER_NAMES: Record<SocialProvider, string> = { kakao: "카카오", google: "Google", apple: "Apple" };

/** 로그인 첫 화면 (디자인: w-01-login). cover: 서버에서 그린 앨범 표지 */
export function LoginView({ cover }: { cover: React.ReactNode }) {
  const [mode, setMode] = useState<EmailAuthMode | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<SocialProvider | null>(null);
  const router = useRouter();

  // 카카오·Google 화면에서 뒤로 가기로 돌아오면 브라우저가 이 화면을 그대로 되살려서, 로딩 표시를 풀어 줘요
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => event.persisted && setPending(null);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const done = ({ isNewUser }: { isNewUser: boolean }) => router.replace(isNewUser ? "/onboarding" : "/");

  const startSocial = async (provider: SocialProvider) => {
    setNotice(null);
    if (USE_MOCK) {
      done(await socialLogin(provider, {}));
      return;
    }
    if (!isSocialConfigured(provider)) {
      setNotice(`${PROVIDER_NAMES[provider]} 로그인은 준비 중이에요. 이메일로 시작해 주세요.`);
      return;
    }

    setPending(provider);
    // 카카오·Google은 그 서비스 화면으로 넘어가요. 돌아오면 /oauth/redirect/{provider}에서 마무리해요
    if (provider === "kakao") return startKakaoLogin();
    if (provider === "google") return startGoogleLogin();

    try {
      const result = await signInWithApple();
      if (result) done(await socialLogin("apple", result));
    } catch (error) {
      setNotice(authErrorMessage(error));
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="mx-auto flex max-w-[400px] flex-col items-center text-center">
      {cover}

      <h1 className="mt-8 text-[22px] font-extrabold tracking-tight">소곤</h1>
      <p className="mt-3 text-[15px] text-ink-sub">들어본 곡에 별점을 남기면 다음에 들을 곡을 골라 드려요</p>

      <div className="mt-8 flex w-full flex-col gap-2">
        <SocialButton onClick={() => startSocial("kakao")} disabled={pending !== null} loading={pending === "kakao"} icon={<KakaoIcon />} className="bg-[#fee500] text-[#191919]">
          카카오로 시작하기
        </SocialButton>
        <SocialButton onClick={() => startSocial("google")} disabled={pending !== null} loading={pending === "google"} icon={<GoogleIcon />} className="bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-line)]">
          Google로 시작하기
        </SocialButton>
        <SocialButton onClick={() => startSocial("apple")} disabled={pending !== null} loading={pending === "apple"} icon={<AppleIcon />} className="bg-black text-[#f8f8f3]">
          Apple로 시작하기
        </SocialButton>
        <SocialButton onClick={() => setMode("signup")} icon={<MailIcon className="size-5" />} className="glass text-ink">
          이메일로 시작하기
        </SocialButton>
      </div>

      <p role="status" className="mt-2 text-[13px] font-semibold text-accent-strong">
        {notice}
      </p>

      <button
        type="button"
        onClick={() => setMode("login")}
        className="h-12 text-[15px] font-semibold text-ink-sub underline-offset-4 hover:underline"
      >
        이미 계정이 있나요? 이메일로 로그인
      </button>

      <p className="mt-2 text-[13px] text-ink-sub">
        시작하면{" "}
        <a href="#" className="underline underline-offset-2">
          이용약관
        </a>
        과{" "}
        <a href="#" className="underline underline-offset-2">
          개인정보처리방침
        </a>
        에 동의하게 돼요
      </p>

      <EmailAuthModal mode={mode} onModeChange={setMode} onClose={() => setMode(null)} />
    </div>
  );
}

function SocialButton({
  className,
  children,
  onClick,
  disabled,
  loading = false,
  icon,
}: {
  className: string;
  icon: React.ReactNode;
  /** 아이콘 자리에 로딩 표시를 보여 줘요 */
  loading?: boolean;
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={loading || undefined}
      className={`flex h-[52px] w-full items-center justify-center rounded-md px-6 text-[15px] font-bold transition hover:brightness-[1.03] disabled:cursor-wait disabled:opacity-60 ${className}`}
    >
      {/* 아이콘 시작점을 버튼끼리 맞추려고 가장 긴 문구 너비로 고정해요 */}
      <span className="flex w-[148px] items-center gap-2">
        {loading ? <Spinner className="size-5" /> : icon}
        {children}
      </span>
    </button>
  );
}

function KakaoIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
      <path d="M12 3.5c-5 0-9 3.1-9 7 0 2.5 1.7 4.7 4.2 5.9l-.9 3.4c-.1.3.3.6.6.4l4-2.6h1.1c5 0 9-3.1 9-7s-4-7.1-9-7.1Z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden viewBox="-1.33 -1.33 26.67 26.67" className="size-5">
      <path fill="#4285F4" d="M22.5 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8Z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1-3.7 1-2.8 0-5.2-1.9-6.1-4.5H2.3v2.8A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.9 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.3a11 11 0 0 0 0 9.8l3.6-2.8Z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.1 1.6l3.1-3.1A11 11 0 0 0 2.3 7.1l3.6 2.8C6.8 7.3 9.2 5.4 12 5.4Z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
      <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7a4.6 4.6 0 0 0-3.6-2c-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.2-.8a4.8 4.8 0 0 0-4 2.4c-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.1-1.2 2.9-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.4-1-2.3-3.8ZM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4Z" />
    </svg>
  );
}
