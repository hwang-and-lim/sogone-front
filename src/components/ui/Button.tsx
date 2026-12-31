import type { ButtonHTMLAttributes } from "react";
import { Spinner } from "./Spinner";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "glass";
  /** 처리하는 동안 로딩 표시를 보여 주고 누르지 못하게 해요 */
  loading?: boolean;
};

const VARIANTS = {
  primary:
    "bg-accent text-white shadow-[0_6px_18px_rgb(222_66_33/0.25),inset_0_1px_0_rgb(255_255_255/0.35)] hover:brightness-105",
  glass: "glass text-ink hover:bg-white/70",
};

/** 둥근 버튼. 기본은 포인트 색 */
export function Button({ variant = "primary", className = "", type = "button", loading = false, disabled, children, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex h-[52px] items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  );
}
