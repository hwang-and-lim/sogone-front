/**
 * 모든 화면 뒤에 까는 리퀴드 글래스 배경.
 * 디자인(웹 / 곡 상세)의 흐린 앨범 표지 4장을 같은 위치·흐림·채도로 그려서 낮은 해상도로 저장한 이미지예요.
 * 아래쪽 절반은 위쪽을 뒤집은 그림이라, 긴 페이지에서 반복돼도 이음새가 보이지 않아요.
 * 디자인처럼 페이지와 함께 스크롤돼요. 한 장의 높이는 모바일 900px, 웹 1558px (디자인 값)
 */
export function GlassBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 bg-[url(/backgrounds/album-backdrop.webp)] bg-[length:100%_1800px] bg-repeat-y md:bg-[length:100%_3116px]"
    />
  );
}

/** 로그인 화면 전용 배경 (디자인: 웹 / 로그인). 화면에 고정돼요 */
export function LoginBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 bg-[url(/backgrounds/glass-backdrop.png)] bg-[length:100%_100%]"
    />
  );
}
