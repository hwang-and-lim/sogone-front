"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Checkbox } from "@/components/ui/Checkbox";
import { TextField } from "@/components/ui/TextField";
import { ApiError } from "@/lib/api/client";
import { checkNickname, sendEmailCode, signup, verifyEmailCode } from "../api";
import { authErrorMessage } from "../errors";
import { PasswordToggle } from "./PasswordToggle";
import { SwitchLink } from "./EmailAuthModal";

type EmailSignupFormProps = {
  onSuccess: (result: { isNewUser: boolean }) => void;
  onSwitch: () => void;
};

const NICKNAME_MAX = 20;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,64}$/;

/** 이메일 인증 진행 단계: 입력 → 코드 보냄 → 인증 완료 */
type EmailStep = "input" | "sent" | "verified";

export function EmailSignupForm({ onSuccess, onSwitch }: EmailSignupFormProps) {
  const [email, setEmail] = useState("");
  const [emailStep, setEmailStep] = useState<EmailStep>("input");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nickname, setNickname] = useState("");
  const [terms, setTerms] = useState({ service: false, privacy: false, marketing: false });

  const [busy, setBusy] = useState<"send" | "verify" | "submit" | null>(null);
  const [errors, setErrors] = useState<{ email?: string; code?: string; password?: string; nickname?: string; form?: string }>({});

  const emailValid = EMAIL_PATTERN.test(email.trim());
  const passwordValid = PASSWORD_PATTERN.test(password);
  const nicknameLength = nickname.trim().length;
  const nicknameValid = nicknameLength >= 2 && nicknameLength <= NICKNAME_MAX;
  const canSubmit = emailStep === "verified" && passwordValid && nicknameValid && terms.service && terms.privacy;

  const run = async (kind: NonNullable<typeof busy>, task: () => Promise<void>) => {
    setBusy(kind);
    try {
      await task();
    } finally {
      setBusy(null);
    }
  };

  const sendCode = () =>
    run("send", async () => {
      setErrors({});
      try {
        await sendEmailCode(email.trim());
        setEmailStep("sent");
        setCode("");
      } catch (e) {
        setErrors({ email: authErrorMessage(e) });
      }
    });

  const verifyCode = () =>
    run("verify", async () => {
      setErrors((prev) => ({ ...prev, code: undefined }));
      try {
        await verifyEmailCode(email.trim(), code.trim());
        setEmailStep("verified");
      } catch (e) {
        setErrors((prev) => ({ ...prev, code: authErrorMessage(e) }));
      }
    });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    run("submit", async () => {
      setErrors({});
      try {
        await checkNickname(nickname.trim());
        onSuccess(await signup({ email: email.trim(), password, nickname: nickname.trim() }));
      } catch (e) {
        const message = authErrorMessage(e);
        const code = e instanceof ApiError ? e.code : "";
        if (code === "DUPLICATE_NICKNAME") setErrors({ nickname: message });
        else if (code === "DUPLICATE_EMAIL" || code === "NOT_VERIFY_EMAIL") {
          setEmailStep("input");
          setErrors({ email: message });
        } else setErrors({ form: message });
      }
    });
  };

  const allRequired = terms.service && terms.privacy && terms.marketing;

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <TextField
        label="이메일"
        type="email"
        autoComplete="email"
        value={email}
        readOnly={emailStep === "verified"}
        onChange={(e) => {
          setEmail(e.target.value);
          if (emailStep !== "input") setEmailStep("input");
        }}
        placeholder="you@example.com"
        error={errors.email}
        hint={emailStep === "verified" ? "인증을 마쳤어요" : undefined}
        trailing={
          emailStep !== "verified" && (
            <InlineAction disabled={!emailValid} loading={busy === "send"} onClick={sendCode}>
              {emailStep === "sent" ? "다시 보내기" : "인증하기"}
            </InlineAction>
          )
        }
      />

      {emailStep === "sent" && (
        <TextField
          label="인증 코드"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="메일로 받은 코드"
          hint="10분 안에 입력해 주세요"
          error={errors.code}
          trailing={
            <InlineAction disabled={code.trim().length === 0} loading={busy === "verify"} onClick={verifyCode}>
              확인
            </InlineAction>
          }
        />
      )}

      <TextField
        label="비밀번호"
        type={showPassword ? "text" : "password"}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        hint="8~64자, 영문·숫자·특수문자 포함"
        error={password && !passwordValid ? "8~64자로 영문·숫자·특수문자를 모두 넣어 주세요" : errors.password}
        trailing={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
      />

      <TextField
        label="닉네임"
        autoComplete="nickname"
        maxLength={NICKNAME_MAX}
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        placeholder="2자 이상"
        counter={`${nicknameLength} / ${NICKNAME_MAX}`}
        error={errors.nickname}
      />

      <fieldset className="glass-card flex flex-col rounded-2xl px-4 py-2">
        <legend className="sr-only">약관 동의</legend>
        <Checkbox
          checked={allRequired}
          onChange={(e) => {
            const checked = e.target.checked;
            setTerms({ service: checked, privacy: checked, marketing: checked });
          }}
        >
          모두 동의해요
        </Checkbox>
        <hr className="border-line" />
        <Checkbox checked={terms.service} onChange={(e) => setTerms((t) => ({ ...t, service: e.target.checked }))}>
          [필수] 이용약관
        </Checkbox>
        <Checkbox checked={terms.privacy} onChange={(e) => setTerms((t) => ({ ...t, privacy: e.target.checked }))}>
          [필수] 개인정보 수집·이용
        </Checkbox>
        <Checkbox checked={terms.marketing} onChange={(e) => setTerms((t) => ({ ...t, marketing: e.target.checked }))}>
          [선택] 이벤트와 혜택 알림
        </Checkbox>
      </fieldset>

      {errors.form && (
        <p role="alert" className="text-sm font-semibold text-accent-strong">
          {errors.form}
        </p>
      )}

      <Button type="submit" disabled={!canSubmit} loading={busy === "submit"}>
        {busy === "submit" ? "가입하는 중…" : "가입하기"}
      </Button>
      <SwitchLink question="이미 계정이 있나요?" action="로그인" onClick={onSwitch} />
    </form>
  );
}

function InlineAction({
  disabled,
  loading,
  onClick,
  children,
}: {
  disabled: boolean;
  loading: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={onClick}
      className="tap-target -mr-2 inline-flex h-8 items-center gap-2 shrink-0 rounded-full bg-ink px-4 text-xs font-bold text-white transition hover:bg-ink/85 disabled:bg-ink/25"
    >
      {loading && <Spinner className="size-3" />}
      {children}
    </button>
  );
}
