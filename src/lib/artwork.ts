/** artworkUrl 템플릿의 {w}x{h}에 크기를 넣어요 (0-6 앨범아트) */
export function artworkSrc(template: string | null, size: number) {
  if (!template) return null;
  return template.replace("{w}", String(size)).replace("{h}", String(size));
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
