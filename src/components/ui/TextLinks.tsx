import Link from "next/link";

type TextLinksProps = {
  label: string;
  items: { key: string | number; href: string; label: string }[];
  className?: string;
};

/** 태그, 하위 장르처럼 짧은 링크 묶음. 첫 글자를 본문 시작선에 맞춰요 */
export function TextLinks({ label, items, className = "flex-wrap" }: TextLinksProps) {
  return (
    <ul aria-label={label} className={`-mx-2 flex min-w-0 ${className}`}>
      {items.map((item) => (
        <li key={item.key} className="max-w-full shrink-0">
          <Link
            href={item.href}
            prefetch={false}
            className="flex h-12 max-w-[216px] items-center px-2 text-[15px] font-medium underline-offset-4 hover:underline"
          >
            <span className="truncate">{item.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
