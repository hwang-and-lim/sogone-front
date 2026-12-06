"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MailIcon } from "@/components/ui/icons";
import { USE_MOCK } from "@/lib/api/client";
import { fallbackGradient } from "@/lib/artwork";
import { socialLogin } from "../api";
import { authErrorMessage } from "../errors";
import { isSocialConfigured, signInWithApple, startGoogleLogin, startKakaoLogin, type SocialProvider } from "../social";
import { EmailAuthModal, type EmailAuthMode } from "./EmailAuthModal";

const PROVIDER_NAMES: Record<SocialProvider, string> = { kakao: "카카오", google: "Google", apple: "Apple" };

// 표지에 쓸 색 (실제 앨범아트 대신 그라데이션)
const SEEDS = ["sogone-a", "sogone-b", "sogone-c", "sogone-d"];

/** 로그인 첫 화면 (디자인: w-01-login) */
export function LoginView() {
  const [mode, setMode] = useState<EmailAuthMode | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<SocialProvider | null>(null);
  const router = useRouter();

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
    <div className="mx-auto flex max-w-[400px] flex-col items-center pt-4 text-center sm:pt-10">
      <CoverArt />

      <h1 className="mt-8 text-[30px] font-extrabold tracking-tight">소곤</h1>
      <p className="mt-2 text-base text-ink-sub">들어본 곡에 별점을 남기면 다음에 들을 곡을 골라 드려요</p>

      <div className="mt-9 flex w-full flex-col gap-2.5">
        <SocialButton onClick={() => startSocial("kakao")} disabled={pending !== null} className="bg-[#fee500] text-[#191919]">
          <KakaoIcon />
          카카오로 시작하기
        </SocialButton>
        <SocialButton onClick={() => startSocial("google")} disabled={pending !== null} className="bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-line)]">
          <GoogleIcon />
          Google로 시작하기
        </SocialButton>
        <SocialButton onClick={() => startSocial("apple")} disabled={pending !== null} className="bg-black text-[#f8f8f3]">
          <AppleIcon />
          Apple로 시작하기
        </SocialButton>
        <SocialButton onClick={() => setMode("signup")} className="glass text-ink">
          <MailIcon className="size-5" />
          이메일로 시작하기
        </SocialButton>
      </div>

      <p role="status" className="mt-3 min-h-5 text-[13px] font-semibold text-accent-strong">
        {notice}
      </p>

      <button
        type="button"
        onClick={() => setMode("login")}
        className="mt-1 text-sm font-semibold text-ink-sub underline-offset-4 hover:underline"
      >
        이미 계정이 있나요? 이메일로 로그인
      </button>

      <p className="mt-6 text-xs text-muted">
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
}: {
  className: string;
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex h-[52px] w-full items-center justify-center rounded-md px-5 text-[15px] font-bold transition hover:brightness-[1.03] disabled:cursor-wait disabled:opacity-60 ${className}`}
    >
      {/* 아이콘 시작점을 버튼끼리 맞추려고 가장 긴 문구 너비로 고정해요 */}
      <span className="flex w-[148px] items-center gap-2">{children}</span>
    </button>
  );
}

/** 기울어진 앨범 두 장과 뒤로 보이는 LP */
function CoverArt() {
  return (
    <div aria-hidden className="relative h-[150px] w-[220px]">
      <div className="absolute left-[70px] top-[6px] size-[136px] rounded-full bg-[radial-gradient(circle,#e9e7df_0_6%,#3a3a3a_7%_15%,#1c1c1c_16%_100%)] shadow-lg" />
      <div
        className="absolute left-[8px] top-[18px] size-[118px] -rotate-[8deg] shadow-[0_12px_28px_rgb(21_25_26/0.22)]"
        style={{ background: fallbackGradient(SEEDS[0]) }}
      />
      <div
        className="absolute left-[54px] top-[10px] size-[124px] rotate-[6deg] shadow-[0_14px_32px_rgb(21_25_26/0.25)]"
        style={{ background: fallbackGradient(SEEDS[1]) }}
      />
    </div>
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
    <svg aria-hidden viewBox="0 0 24 24" className="mx-px size-[18px]">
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
