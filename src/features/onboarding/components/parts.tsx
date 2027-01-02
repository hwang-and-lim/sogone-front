import type { ReactNode } from "react";
import { CheckIcon } from "@/components/ui/icons";

/** 단계 번호, 제목, 설명. onBack이 있으면 이전 단계로 가는 버튼도 보여요 */
type StepHeaderProps = {
  step: number;
  title: string;
  description: string;
  onBack?: () => void;
  backDisabled?: boolean;
};

export function StepHeader({ step, title, description, onBack, backDisabled }: StepHeaderProps) {
  return (
    <header>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          disabled={backDisabled}
          className="mb-2 flex h-12 items-center gap-2 text-[15px] font-semibold text-ink-sub transition hover:text-ink disabled:opacity-50"
        >
          <span aria-hidden>←</span>
          이전
        </button>
      )}
      <p className="text-[13px] font-semibold text-ink-sub">{step} / 3</p>
      <h1 className="mt-3 text-[22px] font-extrabold leading-tight tracking-tight sm:text-5xl sm:leading-tight">{title}</h1>
      <p className="mt-3 text-[15px] text-ink-sub">{description}</p>
    </header>
  );
}

/** 아래쪽 버튼 줄: 왼쪽 고른 개수, 오른쪽 다음 */
export function StepFooter({ children }: { children: ReactNode }) {
  return <div className="mt-8 flex items-center justify-between gap-4">{children}</div>;
}

/** 선택됨 표시 동그라미 */
export function CheckBadge({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`grid place-items-center rounded-full bg-accent text-white ${className}`}
    >
      <CheckIcon className="size-3.5" />
    </span>
  );
}
