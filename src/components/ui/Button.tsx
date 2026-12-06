import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "glass";
};

const VARIANTS = {
  primary:
    "bg-accent text-white shadow-[0_6px_18px_rgb(222_66_33/0.25),inset_0_1px_0_rgb(255_255_255/0.35)] hover:brightness-105",
  glass: "glass text-ink hover:bg-white/70",
};

/** 둥근 버튼. 기본은 포인트 색 */
export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex h-[52px] items-center justify-center gap-2 rounded-full px-5 text-[15px] font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
