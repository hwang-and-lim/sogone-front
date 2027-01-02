import type { InputHTMLAttributes } from "react";
import { SearchIcon } from "./icons";

type SearchFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** 탐색 화면의 큰 검색창. 상자 없이 밑줄만 있어요 */
  large?: boolean;
};

/** 검색창 */
export function SearchField({ label, large = false, ...props }: SearchFieldProps) {
  return (
    <label
      className={
        large
          ? "flex h-14 items-center gap-3 border-b-2 border-ink focus-within:border-accent"
          : "glass flex h-12 items-center gap-2 rounded-btn px-4 focus-within:outline-2 focus-within:outline-accent/50"
      }
    >
      <SearchIcon className={`shrink-0 ${large ? "size-[22px] text-ink" : "size-[18px] text-ink-sub"}`} />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        placeholder={label}
        className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-sub ${large ? "text-lg sm:text-[22px]" : "text-[15px]"}`}
        {...props}
      />
    </label>
  );
}
