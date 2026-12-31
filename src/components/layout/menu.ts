/** 메뉴에 "지금 여기"로 표시할지. 검색과 장르는 탐색 메뉴에 속해요 */
export function isCurrentMenu(href: string, pathname: string | null) {
  if (pathname === null) return false;
  if (href === "/") return pathname === "/";
  const paths = href === "/explore" ? ["/explore", "/search", "/genres"] : [href];
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
