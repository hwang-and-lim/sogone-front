import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

/** 로그인한 뒤 보는 화면: 메뉴·검색·알림이 있는 헤더와 푸터 */
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="page-container flex-1 pt-8 sm:pt-10">{children}</main>
      <SiteFooter />
    </>
  );
}
