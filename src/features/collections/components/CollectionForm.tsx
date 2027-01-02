"use client";

import { type SyntheticEvent, useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { TextField } from "@/components/ui/TextField";
import { collectionErrorMessage } from "../api";
import type { CollectionInput } from "../types";

const MAX_TITLE = 30;
const MAX_DESCRIPTION = 200;

type CollectionFormProps = {
  initial?: CollectionInput;
  /** 저장 버튼 위에 보일 안내 */
  note?: string;
  submitLabel: string;
  onSubmit: (input: CollectionInput) => Promise<void>;
};

/** 컬렉션 만들기·고치기 (디자인: dm-06-collection-new) */
export function CollectionForm({ initial, note, submitLabel, onSubmit }: CollectionFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [isPublic, setIsPublic] = useState(initial?.isPublic ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const descriptionId = useId();

  const submit = async (event: SyntheticEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), isPublic });
    } catch (cause) {
      setError(collectionErrorMessage(cause));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <TextField
        label="이름"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={MAX_TITLE}
        counter={`${title.length} / ${MAX_TITLE}`}
        placeholder="비 오는 날 듣는 곡"
        // 창을 열 때는 data-autofocus가, 열린 창에서 바뀔 때는 autoFocus가 여기로 옮겨요
        autoFocus
        data-autofocus
      />
      <div className="flex flex-col gap-2">
        <label htmlFor={descriptionId} className="text-[13px] font-bold">
          설명 (선택)
        </label>
        <textarea
          id={descriptionId}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={MAX_DESCRIPTION}
          rows={3}
          className="glass resize-none rounded-[14px] p-4 text-[15px] outline-none focus-visible:outline-2 focus-visible:outline-accent/50"
        />
        <p className="text-right text-[13px] text-ink-sub">
          {description.length} / {MAX_DESCRIPTION}
        </p>
      </div>
      <div className="glass rounded-[14px] px-4">
        <Switch
          label="공개 컬렉션"
          description={isPublic ? "내 프로필에 보이고, 3곡부터 탐색에도 나와요" : "나만 볼 수 있어요"}
          checked={isPublic}
          onChange={setIsPublic}
        />
      </div>
      {note && <p className="text-[13px] break-words text-ink-sub">{note}</p>}
      {error && (
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <Button type="submit" loading={saving} disabled={!title.trim()}>
        {submitLabel}
      </Button>
    </form>
  );
}
