import { AuthProvider, RequireAuth } from "@/components/layout/AuthGuard";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

/**
 * 로그인한 뒤 보는 화면: 메뉴·검색·알림이 있는 헤더와 푸터. 로그인 전이면 로그인 화면으로 보내요.
 * 헤더는 서버에서 바로 그리고(내 정보는 확인 뒤에 불러와요), 본문은 로그인 확인이 끝난 뒤 그려요.
 */
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <SiteHeader />
      <RequireAuth>
        <main className="page-container flex-1 pt-6">{children}</main>
        <SiteFooter />
        <MobileTabBar />
      </RequireAuth>
    </AuthProvider>
  );
}
