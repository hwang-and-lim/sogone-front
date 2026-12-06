"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "홈" },
  { href: "/explore", label: "탐색" },
  { href: "/community", label: "커뮤니티" },
] as const;

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="주요 메뉴">
      <ul className="flex items-center gap-4 text-sm sm:gap-6 sm:text-[15px]">
        {NAV_ITEMS.map(({ href, label }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={active ? "font-bold text-ink" : "font-medium text-ink-sub hover:text-ink"}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
