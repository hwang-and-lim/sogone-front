import Link from "next/link";
import { Logo } from "@/components/layout/Logo";

/** 로그인·가입 화면: 로고만 있는 헤더 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="glass-bar sticky top-0 z-30">
        <div className="page-container flex h-16">
          <Link href="/login" aria-label="소곤" className="flex shrink-0 items-center">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="page-container flex-1 pb-16 pt-8 sm:pt-10">{children}</main>
    </>
  );
}
