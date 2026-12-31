import Form from "next/form";
import Link from "next/link";
import { SearchField } from "@/components/ui/SearchField";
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

        <Form role="search" action="/search" prefetch={false} className="ml-auto hidden w-full max-w-[260px] md:block">
          <SearchField label="곡, 앨범, 아티스트 검색" name="q" />
        </Form>

        <UserMenu />
      </div>
    </header>
  );
}
