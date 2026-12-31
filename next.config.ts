import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // 로컬 개발용: /api 요청을 백엔드로 대신 보내요.
  // refresh token 쿠키가 SameSite=Strict라, localhost에서 다른 사이트의 API를 직접 부르면 로그인이 유지되지 않아요
  async rewrites() {
    const target = process.env.API_PROXY_TARGET;
    return target ? [{ source: "/api/:path*", destination: `${target}/api/:path*` }] : [];
  },
  images: {
    // Apple Music 앨범아트 (artworkUrl)
    remotePatterns: [{ protocol: "https", hostname: "*.mzstatic.com" }],
    // 85는 앨범 표지(ARTWORK_QUALITY), 75는 기본값이면서 배포 전에 열어 둔 화면이 쓰는 값
    qualities: [75, 85],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
