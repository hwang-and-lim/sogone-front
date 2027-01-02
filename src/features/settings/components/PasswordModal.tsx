"use client";

import { type SyntheticEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { PasswordToggle } from "@/features/auth/components/PasswordToggle";
import { PASSWORD_ERROR, PASSWORD_HINT, PASSWORD_PATTERN } from "@/features/auth/password";
import { ApiError } from "@/lib/api/client";
import { changePassword } from "../api";
import { leave } from "../leave";
import { DoneMessage } from "./DoneMessage";

type PasswordModalProps = { open: boolean; onClose: () => void };

export function PasswordModal({ open, onClose }: PasswordModalProps) {
  const [done, setDone] = useState(false);
  return (
    // 바꾸고 나면 이 기기도 로그아웃된 상태라, 닫아도 로그인 화면으로 가요
    <Modal open={open} title="비밀번호 변경" onClose={done ? leave : onClose}>
      {open && !done && <PasswordForm onDone={() => setDone(true)} />}
      {done && <DoneMessage title="비밀번호를 바꿨어요" description="모든 기기에서 로그아웃됐어요. 새 비밀번호로 다시 로그인해 주세요." action="로그인하러 가기" />}
    </Modal>
  );
}

function PasswordForm({ onDone }: { onDone: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [shown, setShown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentError, setCurrentError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const valid = PASSWORD_PATTERN.test(next);
  const same = next !== "" && next === current;

  const submit = async (event: SyntheticEvent) => {
    event.preventDefault();
    setSaving(true);
    setCurrentError(null);
    setError(null);
    try {
      await changePassword(current, next);
      onDone();
    } catch (cause) {
      const code = cause instanceof ApiError ? cause.code : null;
      if (code === "INVALID_CREDENTIALS") setCurrentError("지금 비밀번호가 맞지 않아요.");
      else if (code === "ACCOUNT_LOCKED") setError("여러 번 틀려서 잠시 막혔어요. 1시간 뒤에 다시 시도해 주세요.");
      else if (code === "NO_PASSWORD") setError("소셜 계정으로 가입해서 비밀번호가 없어요. 비밀번호는 카카오, Google, Apple에서 바꿀 수 있어요.");
      else setError("비밀번호를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSaving(false);
    }
  };

  const toggle = <PasswordToggle shown={shown} onToggle={() => setShown((prev) => !prev)} />;
  const type = shown ? "text" : "password";
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <TextField
        label="지금 비밀번호"
        type={type}
        autoComplete="current-password"
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
        error={currentError}
        trailing={toggle}
        data-autofocus
      />
      <TextField
        label="새 비밀번호"
        type={type}
        autoComplete="new-password"
        value={next}
        onChange={(event) => setNext(event.target.value)}
        hint={PASSWORD_HINT}
        error={same ? "지금 비밀번호와 다르게 써 주세요" : next && !valid ? PASSWORD_ERROR : null}
        trailing={toggle}
      />
      <p className="text-[15px] text-ink-sub">바꾸면 모든 기기에서 로그아웃돼요.</p>
      {error && (
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <Button type="submit" loading={saving} disabled={!current || !valid || same}>
        비밀번호 바꾸기
      </Button>
    </form>
  );
}
