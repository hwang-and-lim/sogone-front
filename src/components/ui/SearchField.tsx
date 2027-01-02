import type { InputHTMLAttributes } from "react";
import { SearchIcon } from "./icons";

type SearchFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** 탐색 화면의 큰 검색창 */
  large?: boolean;
};

/** 유리 효과 검색창 */
export function SearchField({ label, large = false, ...props }: SearchFieldProps) {
  return (
    <label
      className={`glass flex h-12 items-center gap-2 rounded-full px-4 focus-within:outline-2 focus-within:outline-accent/50 ${
        large ? "sm:h-[60px] sm:rounded-[20px]" : ""
      }`}
    >
      <SearchIcon className="size-[18px] shrink-0 text-ink-sub" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        placeholder={label}
        className={`min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-sub ${large ? "sm:text-[15px]" : ""}`}
        {...props}
      />
    </label>
  );
}
