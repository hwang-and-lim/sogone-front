import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PreviewPlayerProvider } from "@/features/player/PreviewPlayerProvider";
import "./globals.css";

const pretendard = localFont({
  src: "../../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "소곤",
    template: "%s | 소곤",
  },
  description: "별점으로 기록하고, 취향에 맞는 음악을 추천받는 음악 평가 서비스",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <PreviewPlayerProvider>
          <SiteHeader />
          <main className="page-container flex-1 pt-8 sm:pt-10">{children}</main>
          <SiteFooter />
        </PreviewPlayerProvider>
      </body>
    </html>
  );
}
