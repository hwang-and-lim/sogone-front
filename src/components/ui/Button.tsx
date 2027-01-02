import type { ButtonHTMLAttributes } from "react";
import { Spinner } from "./Spinner";

/**
 * 버튼의 뜻을 모양으로 구분해요
 * - primary: 이 화면에서 가장 중요한 일 (주황)
 * - paper: 그 밖의 동작 (흰 종이)
 * - on: 이미 한 상태. 다시 누르면 취소돼요 (검정, 체크 아이콘과 함께)
 * - quiet: 취소, 더 보기 (옅은 회색)
 */
type Variant = "primary" | "paper" | "on" | "quiet";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  /** 처리하는 동안 로딩 표시를 보여 주고 누르지 못하게 해요 */
  loading?: boolean;
};

const BASE =
  "inline-flex h-12 items-center justify-center gap-2 rounded-btn px-5 text-[15px] font-semibold whitespace-nowrap transition disabled:cursor-not-allowed";

const VARIANTS = {
  // 처리 중(aria-busy)일 때는 색을 지키고, 누를 수 없을 때만 회색으로 바꿔요
  primary: "btn-press bg-accent text-white hover:bg-accent-strong disabled:not-aria-busy:bg-ink/10 disabled:not-aria-busy:text-ink-sub",
  paper: "btn-press btn-paper disabled:not-aria-busy:bg-ink/10 disabled:not-aria-busy:text-ink-sub",
  on: "bg-ink text-white hover:bg-ink/85",
  quiet: "btn-quiet disabled:not-aria-busy:text-ink/40",
};

/** 버튼 모양. 버튼처럼 보이는 링크도 같이 써요 */
export const buttonClass = (variant: Variant = "primary") => `${BASE} ${VARIANTS[variant]}`;

/** 버튼 */
export function Button({ variant = "primary", className = "", type = "button", loading = false, disabled, children, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${buttonClass(variant)} ${className}`}
      {...props}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  );
}
