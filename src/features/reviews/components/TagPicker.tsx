"use client";

import { useCallback, useState } from "react";
import { PlusIcon } from "@/components/ui/icons";
import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { getTagSuggestions } from "../api";
import { MAX_TAGS } from "../tags";
import { TagInputModal } from "./TagInputModal";

type TagPickerProps = {
  /** 추천 태그의 기준이 되는 곡. 없으면 null */
  appleId: string | null;
  /** 제목 요소의 id */
  labelledBy: string;
  selected: string[];
  onChange: (tags: string[]) => void;
};

/** 추천 태그 칩과 직접 입력. 최대 5개 (디자인: w-13-write-review) */
export function TagPicker({ appleId, labelledBy, selected, onChange }: TagPickerProps) {
  const suggestions = useAsync(useCallback(() => getTagSuggestions(appleId), [appleId]));
  // 직접 넣은 태그는 선택을 풀어도 칩으로 남겨서 다시 고를 수 있게 해요
  // 전에 단 태그는 추천에 없을 수 있어서 맨 앞에 보여 줘요
  const [initial] = useState(selected);
  const [added, setAdded] = useState<string[]>([]);
  const [typing, setTyping] = useState(false);

  const suggested = suggestions.status === "success" ? suggestions.data.map((tag) => tag.name) : [];
  const names = [...new Set([...initial, ...suggested, ...added, ...selected])];
  const full = selected.length >= MAX_TAGS;

  const toggle = (name: string) =>
    onChange(selected.includes(name) ? selected.filter((tag) => tag !== name) : [...selected, name]);

  const add = (name: string) => {
    setAdded((prev) => [...prev, name]);
    if (!selected.includes(name)) onChange([...selected, name]);
    setTyping(false);
  };

  return (
    <>
      <div role="group" aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
        {suggestions.status === "loading" && (
          <SkeletonGroup label="추천 태그를 불러오는 중" className="flex flex-wrap gap-2">
            {["w-24", "w-20", "w-28", "w-20", "w-24"].map((width, index) => (
              <SkeletonBox key={index} className={`h-12 rounded-full ${width}`} />
            ))}
          </SkeletonGroup>
        )}
        {names.map((name) => {
          const active = selected.includes(name);
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              disabled={full && !active}
              onClick={() => toggle(name)}
              className={`h-12 min-w-12 rounded-btn px-4 text-[15px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                active ? "bg-ink text-white" : "glass text-ink hover:bg-white/70"
              }`}
            >
              #{name}
            </button>
          );
        })}
        <button
          type="button"
          disabled={full}
          onClick={() => setTyping(true)}
          className="inline-flex h-12 items-center gap-2 rounded-btn border border-dashed border-ink/40 px-4 text-[15px] font-semibold text-ink-sub hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          <PlusIcon className="size-4" />
          직접 입력
        </button>
      </div>
      <TagInputModal open={typing} onClose={() => setTyping(false)} onAdd={add} />
    </>
  );
}
