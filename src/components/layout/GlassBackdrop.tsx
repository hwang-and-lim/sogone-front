// 디자인(w-01-login 등)의 흐린 앨범아트 배경 색감을 옮겼어요.
// 화면 너비 기준 위치·크기는 디자인의 블롭 배치(1440px 프레임)를 그대로 비율로 바꾼 값이에요.
const BLOBS = [
  { left: "-25%", top: "-7%", size: "99vw", color: "#a9b5ae" }, // 왼쪽 위: 회녹색
  { left: "55%", top: "7%", size: "81vw", color: "#f2906f" }, // 오른쪽: 코랄
  { left: "-20%", top: "67%", size: "90vw", color: "#bdb2cf" }, // 왼쪽 아래: 라벤더
  { left: "60%", top: "89%", size: "85vw", color: "#a88f80" }, // 오른쪽 아래: 웜그레이
];

/** 모든 화면 뒤에 까는 리퀴드 글래스 배경 */
export function GlassBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {BLOBS.map((blob) => (
        <div
          key={blob.color}
          className="absolute aspect-square rounded-full blur-[70px] saturate-150"
          style={{
            left: blob.left,
            top: blob.top,
            width: blob.size,
            background: blob.color,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-[rgb(241_242_235/0.5)]" />
    </div>
  );
}
