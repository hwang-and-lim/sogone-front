"use client";

import { useCallback, useState } from "react";
import { PlusIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { TextField } from "@/components/ui/TextField";
import { useAsync } from "@/hooks/useAsync";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { searchTags } from "../api";
import { MAX_TAG_LENGTH, normalizeTag, tagLength } from "../tags";

type TagInputModalProps = {
  open: boolean;
  onClose: () => void;
  onAdd: (name: string) => void;
};

/** 태그 직접 입력. 비슷한 태그를 먼저 보여 주고, 없으면 새 태그로 넣어요 (디자인: dw-05-tag-input) */
export function TagInputModal({ open, onClose, onAdd }: TagInputModalProps) {
  return (
    <Modal open={open} title="태그 직접 입력" onClose={onClose}>
      {/* 열 때마다 빈 입력칸으로 시작해요 */}
      {open && <TagInput onAdd={onAdd} />}
    </Modal>
  );
}

function TagInput({ onAdd }: { onAdd: (name: string) => void }) {
  const [text, setText] = useState("");
  const name = normalizeTag(text);
  const length = tagLength(name);
  const tooLong = length > MAX_TAG_LENGTH;
  const valid = length > 0 && !tooLong;

  const query = useDebouncedValue(valid ? name : "");
  const results = useAsync(useCallback(() => (query ? searchTags(query) : Promise.resolve([])), [query]));
  const matches = valid && results.status === "success" ? results.data.filter((tag) => tag.name.startsWith(name)) : [];
  const searching = valid && (query !== name || results.status === "loading");
  const isNew = valid && !matches.some((tag) => tag.name === name);

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) onAdd(name);
      }}
    >
      <TextField
        label="태그 이름"
        placeholder="예: 새벽감성"
        value={text}
        onChange={(event) => setText(event.target.value)}
        data-autofocus
        autoComplete="off"
        hint="앞뒤 공백과 대소문자는 자동으로 정리돼요."
        counter={`${length} / ${MAX_TAG_LENGTH}`}
        error={tooLong ? `태그는 ${MAX_TAG_LENGTH}자까지 쓸 수 있어요.` : null}
      />
      {searching && (
        <p role="status" className="flex h-12 items-center gap-2 text-[13px] text-ink-sub">
          <Spinner className="size-4" />
          비슷한 태그를 찾는 중
        </p>
      )}
      <ul className="flex flex-col gap-0.5 divide-y divide-line">
        {matches.map((tag) => (
          <li key={tag.id}>
            <button
              type="button"
              onClick={() => onAdd(tag.name)}
              className="flex h-12 w-full items-center text-left text-[15px] font-semibold hover:text-accent-strong"
            >
              #{tag.name}
            </button>
          </li>
        ))}
        {isNew && (
          <li>
            <button type="submit" className="flex h-12 w-full items-center gap-2 text-left text-[15px] font-semibold text-accent-strong">
              <PlusIcon className="size-4 shrink-0" />
              <span className="truncate">새 태그로 추가: #{name}</span>
            </button>
          </li>
        )}
      </ul>
    </form>
  );
}
