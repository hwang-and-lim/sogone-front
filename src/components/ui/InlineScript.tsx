"use client";

/**
 * 화면이 그려지기 전에 실행할 스크립트. 새로 불러올 때만 실행되고, 화면 안에서 이동하면 실행되지 않아요.
 * (Next.js 문서: guides/preventing-flash-before-hydration)
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
