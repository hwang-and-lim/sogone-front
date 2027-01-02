import Link from "next/link";

type SectionHeaderProps = {
  id: string;
  title: string;
  moreHref?: string;
};

export function SectionHeader({ id, title, moreHref }: SectionHeaderProps) {
  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      <h2 id={id} className="text-lg font-bold tracking-tight text-ink sm:text-[22px]">
        {title}
      </h2>
      {moreHref && (
        <Link href={moreHref} prefetch={false} className="-my-2 flex h-12 min-w-12 shrink-0 items-center justify-end text-[13px] text-ink-sub hover:text-ink">
          더보기
        </Link>
      )}
    </div>
  );
}
