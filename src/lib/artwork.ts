/** 표지 이미지 품질. next.config.ts의 images.qualities에도 있어야 해요 */
export const ARTWORK_QUALITY = 85;

/** 가장 크게 보이는 표지(앨범 상세)도 3배 화면에서 선명한 크기(px) */
const ARTWORK_SIZE = 1200;

/**
 * artworkUrl 템플릿의 {w}x{h}에 크기를 넣어요 (0-6 앨범아트).
 * 화면에 맞는 크기로 줄이는 일은 next/image가 sizes를 보고 해요. 원본 주소가 하나라 화면끼리 캐시도 함께 써요.
 */
export function artworkSrc(template: string | null) {
  if (!template) return null;
  return template.replace("{w}", String(ARTWORK_SIZE)).replace("{h}", String(ARTWORK_SIZE));
}

/** 앨범아트가 없을 때 쓰는 그라데이션. 같은 곡은 항상 같은 색이에요 */
export function fallbackGradient(seed: string) {
  // FNV-1a: 끝자리만 다른 ID도 색이 크게 달라지게
  let hash = 0x811c9dc5;
  for (const char of seed) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  }
  const hue = (hash >>> 0) % 360;
  return `linear-gradient(135deg, hsl(${hue} 55% 62%), hsl(${(hue + 50) % 360} 60% 38%))`;
}
