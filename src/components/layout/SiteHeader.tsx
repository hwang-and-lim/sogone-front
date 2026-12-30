import Link from "next/link";
import { SearchIcon } from "@/components/ui/icons";
import { Logo } from "./Logo";
import { MainNav } from "./MainNav";
import { UserMenu } from "./UserMenu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 glass-bar">
      <div className="page-container flex flex-wrap items-center gap-x-4 sm:h-16 sm:flex-nowrap">
        <Link href="/" aria-label="소곤 홈" className="flex h-16 shrink-0 items-center">
          <Logo />
        </Link>

        <MainNav />

        <form role="search" action="/search" className="ml-auto hidden w-full max-w-[260px] md:block">
          <label className="flex h-12 items-center gap-2 glass rounded-full px-4 text-sm focus-within:outline-2 focus-within:outline-accent/40">
            <SearchIcon className="size-[18px] shrink-0 text-muted" />
            <span className="sr-only">검색</span>
            <input
              type="search"
              name="q"
              placeholder="곡, 앨범, 아티스트 검색"
              className="w-full bg-transparent outline-none placeholder:text-[#757575]"
            />
          </label>
        </form>

        <UserMenu />
      </div>
    </header>
  );
}
