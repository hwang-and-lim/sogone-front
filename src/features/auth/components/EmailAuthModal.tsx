"use client";

import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { EmailLoginForm } from "./EmailLoginForm";
import { EmailSignupForm } from "./EmailSignupForm";

export type EmailAuthMode = "login" | "signup";

type EmailAuthModalProps = {
  mode: EmailAuthMode | null;
  onModeChange: (mode: EmailAuthMode) => void;
  onClose: () => void;
};

/** 이메일 로그인·가입 모달 (디자인: dw-04-email-signup) */
export function EmailAuthModal({ mode, onModeChange, onClose }: EmailAuthModalProps) {
  const router = useRouter();
  const done = ({ isNewUser }: { isNewUser: boolean }) => router.replace(isNewUser ? "/onboarding" : "/");

  return (
    <Modal open={mode !== null} title={mode === "login" ? "이메일로 로그인" : "이메일로 시작하기"} onClose={onClose}>
      {mode === "login" && <EmailLoginForm onSuccess={done} onSwitch={() => onModeChange("signup")} />}
      {mode === "signup" && <EmailSignupForm onSuccess={done} onSwitch={() => onModeChange("login")} />}
    </Modal>
  );
}

export function SwitchLink({ question, action, onClick }: { question: string; action: string; onClick: () => void }) {
  return (
    <p className="text-center text-[15px] text-ink-sub">
      {question}{" "}
      <button type="button" onClick={onClick} className="tap-target font-bold text-accent-strong hover:underline">
        {action}
      </button>
    </p>
  );
}
