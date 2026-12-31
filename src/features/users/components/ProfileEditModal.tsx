"use client";

import { type SyntheticEvent, useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { ApiError } from "@/lib/api/client";
import { updateProfile } from "../api";

const NICKNAME = /^[가-힣A-Za-z0-9_]{2,20}$/;
const MAX_BIO = 150;

type ProfileEditModalProps = { open: boolean; nickname: string; bio: string; onClose: () => void; onSaved: () => void };

export function ProfileEditModal({ open, onClose, ...props }: ProfileEditModalProps) {
  return (
    <Modal open={open} title="프로필 편집" onClose={onClose}>
      {/* 열 때마다 저장된 값으로 시작해요 */}
      {open && <EditForm onClose={onClose} {...props} />}
    </Modal>
  );
}

function EditForm({ nickname: savedNickname, bio: savedBio, onClose, onSaved }: Omit<ProfileEditModalProps, "open">) {
  const [nickname, setNickname] = useState(savedNickname);
  const [bio, setBio] = useState(savedBio);
  const [nicknameError, setNicknameError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const bioId = useId();
  const bioLength = [...bio.trim()].length;

  const submit = async (event: SyntheticEvent) => {
    event.preventDefault();
    const nextNickname = nickname.trim();
    // 가입할 때는 더 넓은 규칙을 써서, 그대로 둔 닉네임은 검사하지 않아요
    if (nextNickname !== savedNickname && !NICKNAME.test(nextNickname)) {
      setNicknameError("한글, 영문, 숫자, _로 2~20자를 써 주세요.");
      return;
    }
    setSaving(true);
    setNicknameError(null);
    setError(null);
    try {
      await updateProfile({ ...(nextNickname !== savedNickname && { nickname: nextNickname }), bio: bio.trim() });
      onSaved();
      onClose();
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === "DUPLICATE_NICKNAME") setNicknameError("이미 쓰고 있는 닉네임이에요.");
      else setError("저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <TextField
        label="닉네임"
        value={nickname}
        onChange={(event) => setNickname(event.target.value)}
        hint="한글, 영문, 숫자, _로 2~20자"
        error={nicknameError}
        autoComplete="nickname"
        data-autofocus
      />
      <div className="flex flex-col gap-2">
        <label htmlFor={bioId} className="text-[13px] font-bold">
          소개
        </label>
        <textarea
          id={bioId}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          rows={3}
          placeholder="어떤 음악을 좋아하는지 적어 보세요"
          aria-describedby={`${bioId}-count`}
          className="glass resize-none rounded-[14px] p-4 text-[15px] outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent/50"
        />
        <p id={`${bioId}-count`} className={`text-right text-xs ${bioLength > MAX_BIO ? "font-semibold text-accent-strong" : "text-muted"}`}>
          {bioLength}/{MAX_BIO}
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <Button type="submit" loading={saving} disabled={bioLength > MAX_BIO}>
        저장
      </Button>
    </form>
  );
}
