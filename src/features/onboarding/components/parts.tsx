import Image from "next/image";
import type { InputHTMLAttributes, ReactNode } from "react";
import { CheckIcon, SearchIcon } from "@/components/ui/icons";
import { artworkSrc, fallbackGradient } from "@/lib/artwork";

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
      <p className="text-sm font-semibold text-muted">{step} / 3</p>
      <h1 className="mt-2 text-[28px] font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 text-[15px] text-muted">{description}</p>
    </header>
  );
}

/** 아래쪽 버튼 줄: 왼쪽 고른 개수, 오른쪽 다음 */
export function StepFooter({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex items-center justify-between gap-4">{children}</div>;
}

/** 선택됨 표시 동그라미 */
export function CheckBadge({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`grid place-items-center rounded-full bg-accent text-white shadow-[0_6px_18px_rgb(222_66_33/0.25)] ${className}`}
    >
      <CheckIcon className="size-3.5" />
    </span>
  );
}

/** 유리 효과 검색창 */
export function SearchField({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="glass flex h-12 items-center gap-2 rounded-full px-4 focus-within:outline-2 focus-within:outline-accent/50">
      <SearchIcon className="size-[18px] shrink-0 text-muted" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        placeholder={label}
        className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
        {...props}
      />
    </label>
  );
}

/** 둥근 아티스트 사진. 사진이 없으면 그라데이션 */
export function ArtistAvatar({ seed, artworkUrl, className = "" }: { seed: string; artworkUrl: string | null; className?: string }) {
  const src = artworkSrc(artworkUrl, 200);
  return (
    <div
      className={`relative aspect-square overflow-hidden rounded-full bg-artwork ${className}`}
      style={src ? undefined : { background: fallbackGradient(seed) }}
    >
      {src && <Image src={src} alt="" fill sizes="100px" className="object-cover" />}
    </div>
  );
}
