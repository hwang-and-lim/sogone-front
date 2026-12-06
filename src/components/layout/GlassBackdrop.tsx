/**
 * 모든 화면 뒤에 까는 리퀴드 글래스 배경.
 * 디자인(웹 / 로그인) 화면의 흐린 배경을 그대로 뽑아 낮은 해상도로 저장한 이미지예요.
 * 원래 흐린 그림이라 크게 늘려도 티가 나지 않아요.
 */
export function GlassBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[url(/backgrounds/glass-backdrop.png)] bg-[length:100%_100%]" />
    </div>
  );
}
