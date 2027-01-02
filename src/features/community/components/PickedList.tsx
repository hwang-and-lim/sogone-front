"use client";

import { CloseIcon } from "@/components/ui/icons";
import { type Picked, pickedItem, pickedKey } from "../types";
import { MusicRow } from "./parts";

type PickedListProps = { picked: Picked[]; onChange: (picked: Picked[]) => void; sortable?: boolean };

/** 고른 곡. sortable이면 순서도 바꿀 수 있어요 */
export function PickedList({ picked, onChange, sortable = false }: PickedListProps) {
  const moveUp = (index: number) => onChange([...picked.slice(0, index - 1), picked[index], picked[index - 1], ...picked.slice(index + 1)]);
  return (
    <ul className="glass flex flex-col gap-0.5 card-20 [--card-p:16px] px-4 py-2">
      {picked.map((item, index) => {
        const { title } = pickedItem(item);
        return (
          <li key={pickedKey(item)} className="flex items-center">
            <ul className="min-w-0 flex-1">
              <MusicRow item={item} />
            </ul>
            {sortable && index > 0 && (
              <button type="button" onClick={() => moveUp(index)} aria-label={`${title} 위로 옮기기`} className="grid size-12 shrink-0 place-items-center rounded-full text-ink-sub hover:bg-ink/5 hover:text-ink">
                <span aria-hidden>↑</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onChange(picked.filter((other) => other !== item))}
              aria-label={`${title} 빼기`}
              className="grid size-12 shrink-0 place-items-center rounded-full text-ink-sub hover:bg-ink/5 hover:text-ink"
            >
              <CloseIcon className="size-4" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
