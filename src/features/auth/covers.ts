import { cacheLife } from "next/cache";
import { artworkSrc } from "@/lib/artwork";

type GenreArtworks = { data: { artworkUrl?: string | null }[] };

const COVER_COUNT = 10;

/**
 * 로그인 화면에 보여 줄 앨범 표지 주소 10개. 장르 표지(5-1) 중에서 하루에 한 번 새로 골라요.
 * 브라우저가 API를 기다리지 않도록 서버가 미리 받아 HTML에 넣어요. 받지 못하면 빈 배열이고, 1분 뒤에 다시 받아요.
 */
export async function getLoginCovers(): Promise<string[]> {
  "use cache";

  try {
    const covers = await fetchCovers();
    cacheLife("days");
    return covers;
  } catch (error) {
    console.error("로그인 화면 표지를 받지 못했어요", error);
    cacheLife("minutes");
    return [];
  }
}

async function fetchCovers() {
  if (!process.env.NEXT_PUBLIC_API_BASE_URL) return []; // 목 모드
  // 로컬의 API 주소는 개발 서버 자신이라, 서버에서는 백엔드를 직접 불러요
  const baseUrl = process.env.API_PROXY_TARGET || process.env.NEXT_PUBLIC_API_BASE_URL;
  const response = await fetch(`${baseUrl}/api/genres`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`GET /api/genres ${response.status}`);

  const { data }: GenreArtworks = await response.json();
  const covers = [...new Set(data.flatMap(({ artworkUrl }) => artworkSrc(artworkUrl ?? null, 300) ?? []))];
  while (covers.length > COVER_COUNT) covers.splice(Math.floor(Math.random() * covers.length), 1);
  return covers;
}
