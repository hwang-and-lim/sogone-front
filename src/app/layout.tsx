import type { Metadata } from "next";
import localFont from "next/font/local";
import { GlassBackdrop } from "@/components/layout/GlassBackdrop";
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
      <body className="relative flex min-h-full flex-col">
        <GlassBackdrop />
        <PreviewPlayerProvider>{children}</PreviewPlayerProvider>
      </body>
    </html>
  );
}
