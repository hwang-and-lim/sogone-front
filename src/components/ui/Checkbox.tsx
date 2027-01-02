import type { InputHTMLAttributes, ReactNode } from "react";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  children: ReactNode;
};

/** 둥근 네모 체크박스. 진짜 input이라 키보드로도 켜고 끌 수 있어요 */
export function Checkbox({ children, className = "", ...inputProps }: CheckboxProps) {
  return (
    <label className={`flex min-h-12 cursor-pointer items-center gap-2 ${className}`}>
      <input type="checkbox" className="peer sr-only" {...inputProps} />
      <span
        aria-hidden
        className="grid size-[22px] shrink-0 place-items-center rounded-md border-[1.5px] border-ink/30 text-white peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent [&>svg]:invisible peer-checked:[&>svg]:visible"
      >
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={3}>
          <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="text-[15px] font-semibold text-ink">{children}</span>
    </label>
  );
}
