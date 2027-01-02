import Link from "next/link";
import { HeaderSearch } from "./HeaderSearch";
import { Logo } from "./Logo";
import { MainNav } from "./MainNav";
import { UserMenu } from "./UserMenu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 glass-bar">
      <div className="page-container flex h-16 items-center gap-x-4 sm:h-18">
        <Link href="/" aria-label="소곤 홈" className="flex h-12 shrink-0 items-center">
          <Logo />
        </Link>

        <MainNav />

        <HeaderSearch />

        <UserMenu />
      </div>
    </header>
  );
}
