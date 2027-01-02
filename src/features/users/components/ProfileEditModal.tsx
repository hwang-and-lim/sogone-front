"use client";

import { type ChangeEvent, type SyntheticEvent, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { TrashIcon } from "@/components/ui/icons";
import { ApiError } from "@/lib/api/client";
import { updateProfile, uploadProfileImage } from "../api";
import { checkImage, IMAGE_TYPES, uploadErrorMessage } from "../profileImage";
import type { UserProfile } from "../types";

const NICKNAME = /^[가-힣A-Za-z0-9_]{2,20}$/;
const MAX_BIO = 150;

type ProfileEditModalProps = { open: boolean; profile: UserProfile; onClose: () => void; onSaved: () => void };

export function ProfileEditModal({ open, onClose, ...props }: ProfileEditModalProps) {
  return (
    <Modal open={open} title="프로필 편집" onClose={onClose}>
      {/* 열 때마다 저장된 값으로 시작해요 */}
      {open && <EditForm onClose={onClose} {...props} />}
    </Modal>
  );
}

/** 사진은 저장을 눌러야 바뀌어요. null이면 그대로 둬요 */
type PhotoChange = { file: File; previewUrl: string } | "REMOVE" | null;

function EditForm({ profile, onClose, onSaved }: Omit<ProfileEditModalProps, "open">) {
  const { nickname: savedNickname, bio: savedBio } = profile;
  const [nickname, setNickname] = useState(savedNickname);
  const [bio, setBio] = useState(savedBio ?? "");
  const [photo, setPhoto] = useState<PhotoChange>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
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
    setPhotoError(null);
    setError(null);
    if (photo && photo !== "REMOVE") {
      try {
        await uploadProfileImage(photo.file);
      } catch (cause) {
        setPhotoError(uploadErrorMessage(cause));
        setSaving(false);
        return;
      }
      // 아래에서 닉네임 저장이 실패해도 사진은 이미 바뀌었어요. 다시 저장할 때 또 올리지 않아요
      setPhoto(null);
      onSaved();
    }
    try {
      await updateProfile({
        ...(nextNickname !== savedNickname && { nickname: nextNickname }),
        ...(photo === "REMOVE" && { profileImageUrl: "" }),
        bio: bio.trim(),
      });
      onSaved();
      onClose();
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === "DUPLICATE_NICKNAME") setNicknameError("이미 쓰고 있는 닉네임이에요.");
      else setError("저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <PhotoField profile={profile} photo={photo} error={photoError} disabled={saving} onChange={setPhoto} onError={setPhotoError} />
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
          className="glass resize-none rounded-btn p-4 text-[15px] outline-none placeholder:text-ink-sub focus-visible:outline-2 focus-visible:outline-accent/50"
        />
        <p id={`${bioId}-count`} className={`text-right text-[13px] ${bioLength > MAX_BIO ? "font-semibold text-accent-strong" : "text-ink-sub"}`}>
          {bioLength}/{MAX_BIO}
        </p>
      </div>
      {error && (
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <Button type="submit" loading={saving} disabled={bioLength > MAX_BIO}>
        저장
      </Button>
    </form>
  );
}

type PhotoFieldProps = {
  profile: UserProfile;
  photo: PhotoChange;
  error: string | null;
  disabled: boolean;
  onChange: (photo: PhotoChange) => void;
  onError: (message: string | null) => void;
};

function PhotoField({ profile, photo, error, disabled, onChange, onError }: PhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const shownUrl = photo === "REMOVE" ? null : (photo?.previewUrl ?? profile.profileImageUrl);

  const change = (next: PhotoChange) => {
    if (photo && photo !== "REMOVE") URL.revokeObjectURL(photo.previewUrl);
    onChange(next);
  };

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // 같은 사진을 다시 골라도 바뀐 것으로 알게
    if (!file) return;
    const problem = checkImage(file);
    onError(problem);
    if (!problem) change({ file, previewUrl: URL.createObjectURL(file) });
  };

  const remove = () => {
    onError(null);
    // 저장된 사진이 없으면 방금 고른 것만 취소해요
    change(profile.profileImageUrl ? "REMOVE" : null);
  };

  return (
    <div role="group" aria-label="프로필 사진" className="flex items-center gap-4">
      <UserAvatar user={{ nickname: profile.nickname, profileImageUrl: shownUrl }} className="size-[88px] text-[22px]" />
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <input ref={inputRef} type="file" accept={IMAGE_TYPES.join(",")} onChange={pick} hidden />
          <Button variant="paper" disabled={disabled} aria-describedby={hintId} onClick={() => inputRef.current?.click()} className="px-4! font-semibold">
            {shownUrl ? "사진 바꾸기" : "사진 고르기"}
          </Button>
          {shownUrl && (
            <Button variant="paper" disabled={disabled} onClick={remove} className="px-4!">
              <TrashIcon className="size-[18px]" />
              지우기
            </Button>
          )}
        </div>
        <p id={hintId} role={error ? "alert" : undefined} className={`text-[13px] ${error ? "font-semibold text-accent-strong" : "text-ink-sub"}`}>
          {error ?? "JPG나 PNG, 10MB까지"}
        </p>
      </div>
    </div>
  );
}
