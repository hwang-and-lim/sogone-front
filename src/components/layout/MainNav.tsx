"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const NAV_ITEMS = [
  { href: "/", label: "홈" },
  { href: "/explore", label: "탐색" },
  { href: "/community", label: "커뮤니티" },
] as const;

/**
 * 주요 메뉴. 주소를 읽는 부분은 Suspense로 감싸서,
 * 주소를 빌드 때 알 수 없는 화면(곡 상세 등)에서도 헤더를 미리 그려 둘 수 있게 해요
 */
export function MainNav() {
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <CurrentNav />
    </Suspense>
  );
}

function CurrentNav() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="주요 메뉴" className="order-last -ml-4 w-full sm:order-none sm:ml-0 sm:w-auto">
      <ul className="flex items-center gap-2 text-[15px]">
        {NAV_ITEMS.map(({ href, label }) => {
          const active = pathname !== null && (href === "/" ? pathname === "/" : pathname.startsWith(href));
          return (
            <li key={href}>
              <Link
                href={href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={`flex h-12 min-w-12 items-center justify-center px-4 ${
                  active ? "font-bold text-ink" : "font-medium text-ink-sub hover:text-ink"
                }`}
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
