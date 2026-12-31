"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { ChatIcon, HomeIcon, SearchIcon, UserIcon } from "@/components/ui/icons";

const TABS = [
  { href: "/", label: "홈", Icon: HomeIcon },
  { href: "/explore", label: "탐색", Icon: SearchIcon },
  { href: "/community", label: "커뮤니티", Icon: ChatIcon },
  { href: "/me", label: "마이", Icon: UserIcon },
] as const;

/** 모바일 아래쪽 메뉴 (디자인: m-05-home). 넓은 화면에서는 헤더 메뉴를 써요 */
export function MobileTabBar() {
  return (
    <Suspense fallback={<Tabs pathname={null} />}>
      <CurrentTabs />
    </Suspense>
  );
}

function CurrentTabs() {
  return <Tabs pathname={usePathname()} />;
}

function Tabs({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="주요 메뉴"
      className="glass-bar fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 rounded-[30px] sm:hidden"
    >
      <ul className="grid grid-cols-4">
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname !== null && (href === "/" ? pathname === "/" : pathname.startsWith(href));
          return (
            <li key={href}>
              <Link
                href={href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={`flex h-[60px] flex-col items-center justify-center text-[11px] ${
                  active ? "font-semibold text-ink" : "font-medium text-ink-sub"
                }`}
              >
                <Icon className="size-6" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
