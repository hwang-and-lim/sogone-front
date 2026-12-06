"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { login } from "../api";
import { authErrorMessage } from "../errors";
import { PasswordToggle } from "./PasswordToggle";
import { SwitchLink } from "./EmailAuthModal";

type EmailLoginFormProps = {
  onSuccess: (result: { isNewUser: boolean }) => void;
  onSwitch: () => void;
};

export function EmailLoginForm({ onSuccess, onSwitch }: EmailLoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      onSuccess(await login(email.trim(), password));
    } catch (e) {
      setError(authErrorMessage(e));
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextField
        label="이메일"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
      />
      <TextField
        label="비밀번호"
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        trailing={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
      />
      {error && (
        <p role="alert" className="text-sm font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="mt-1 h-[50px]">
        {pending ? "로그인하는 중…" : "로그인"}
      </Button>
      <SwitchLink question="아직 계정이 없나요?" action="가입하기" onClick={onSwitch} />
    </form>
  );
}
