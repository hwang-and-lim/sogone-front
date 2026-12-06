import Link from "next/link";

type SectionHeaderProps = {
  id: string;
  title: string;
  moreHref?: string;
};

export function SectionHeader({ id, title, moreHref }: SectionHeaderProps) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 id={id} className="text-[17px] font-bold tracking-tight text-ink sm:text-lg">
        {title}
      </h2>
      {moreHref && (
        <Link href={moreHref} prefetch={false} className="shrink-0 text-[13px] text-muted hover:text-ink">
          더보기
        </Link>
      )}
    </div>
  );
}
