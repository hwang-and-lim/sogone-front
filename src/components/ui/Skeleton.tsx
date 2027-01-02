import type { ReactNode } from "react";

type SkeletonGroupProps = { label: string; className?: string; children: ReactNode };

/** 불러오는 동안 보이는 자리를 감싸요. label은 화면 읽기 프로그램이 읽어요 */
export function SkeletonGroup({ label, className = "", children }: SkeletonGroupProps) {
  return (
    <div role="status" aria-label={label} className={`animate-pulse ${className}`}>
      {children}
    </div>
  );
}

/** 회색 자리 하나. 크기와 모서리는 className으로 정해요 */
export function SkeletonBox({ className }: { className: string }) {
  return <div className={`bg-ink/10 ${className}`} />;
}

type CoverSkeletonsProps = { label: string; count: number; className: string; itemClassName?: string };

/** 표지와 제목 카드가 놓일 자리 */
export function CoverSkeletons({ label, count, className, itemClassName = "" }: CoverSkeletonsProps) {
  return (
    <SkeletonGroup label={label} className={className}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={itemClassName}>
          <SkeletonBox className="mr-[13.8%] aspect-square rounded-cover" />
          <SkeletonBox className="mt-2 h-4 w-3/4 rounded" />
          <SkeletonBox className="mt-2 h-3 w-1/2 rounded" />
        </div>
      ))}
    </SkeletonGroup>
  );
}
