"use client";

import { type SyntheticEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Chips } from "@/components/ui/Chips";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { PasswordToggle } from "@/features/auth/components/PasswordToggle";
import { ApiError } from "@/lib/api/client";
import { withdraw } from "../api";
import { leave } from "../leave";
import { DoneMessage } from "./DoneMessage";

const REASONS = ["추천이 마음에 안 들어요", "자주 안 써요", "다른 서비스를 써요", "기타"].map((label) => ({ value: label, label }));

const NOTICES = [
  "프로필 사진과 소개가 지워지고, 아무도 내 프로필을 볼 수 없어요.",
  "남긴 별점, 리뷰, 글, 댓글은 지워지지 않고 작성자가 “탈퇴한 사용자”로 바뀌어요. 지우고 싶은 글은 탈퇴하기 전에 지워 주세요.",
  "같은 계정으로 다시 가입해도 기록은 돌아오지 않아요.",
];

type WithdrawModalProps = { open: boolean; nickname: string; onClose: () => void };

/** 회원 탈퇴 (디자인: dm-11-delete-account) */
export function WithdrawModal({ open, nickname, onClose }: WithdrawModalProps) {
  const [done, setDone] = useState(false);
  return (
    <Modal open={open} title="회원 탈퇴" onClose={done ? leave : onClose}>
      {open && !done && <WithdrawForm nickname={nickname} onDone={() => setDone(true)} />}
      {done && <DoneMessage title="탈퇴했어요" description="그동안 소곤을 써 주셔서 고마워요." action="확인" />}
    </Modal>
  );
}

function WithdrawForm({ nickname, onDone }: { nickname: string; onDone: () => void }) {
  const [reason, setReason] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  // 비밀번호가 있는 계정인지는 서버만 알아요. 필요하다는 답이 오면 그때 입력칸을 보여 줘요
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: SyntheticEvent) => {
    event.preventDefault();
    setBusy(true);
    setPasswordError(null);
    setError(null);
    try {
      await withdraw({ ...(needsPassword && { password }), ...(reason && { reason }) });
      onDone();
    } catch (cause) {
      const code = cause instanceof ApiError ? cause.code : null;
      if (code === "INVALID_INPUT" && !needsPassword) setNeedsPassword(true);
      else if (code === "INVALID_CREDENTIALS") setPasswordError("비밀번호가 맞지 않아요.");
      else setError("탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <p className="text-[22px] leading-snug font-bold break-words">{nickname}님, 정말 떠나시나요?</p>
        <div className="glass flex flex-col gap-2 rounded-card p-4 text-[15px]">
          <p className="font-bold">탈퇴하면</p>
          <ul className="flex list-disc flex-col gap-2 pl-4 marker:text-ink-sub">
            {NOTICES.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-[15px] font-bold">떠나는 이유를 알려 주세요 (선택)</p>
        <Chips label="떠나는 이유" options={REASONS} value={reason ?? ""} onChange={(value) => setReason(value === reason ? null : value)} />
      </div>
      <Checkbox checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)}>
        위 내용을 확인했어요
      </Checkbox>
      {needsPassword && (
        <TextField
          label="비밀번호"
          hint="본인인지 확인하려고 여쭤봐요"
          type={shown ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={passwordError}
          trailing={<PasswordToggle shown={shown} onToggle={() => setShown((prev) => !prev)} />}
          autoFocus
        />
      )}
      {error && (
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <Button type="submit" loading={busy} disabled={!confirmed || (needsPassword && !password)}>
        탈퇴하기
      </Button>
    </form>
  );
}
