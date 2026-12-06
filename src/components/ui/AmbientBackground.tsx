import { artworkSrc, fallbackGradient } from "@/lib/artwork";

type AmbientBackgroundProps = {
  /** 배경에 번지게 할 곡들 (앞의 4곡을 써요) */
  tracks: { appleId: string; artworkUrl: string | null }[];
};

// 디자인의 블롭 위치 (화면 너비 기준 %)
const BLOBS = [
  { left: "-25%", top: "-5%", size: "100vw" },
  { left: "55%", top: "5%", size: "80vw" },
  { left: "-20%", top: "45%", size: "90vw" },
  { left: "60%", top: "55%", size: "85vw" },
];

/** 앨범아트를 크게 흐리게 깔아 리퀴드 글래스 배경을 만들어요 */
export function AmbientBackground({ tracks }: AmbientBackgroundProps) {
  const picks = tracks.slice(0, BLOBS.length);
  if (picks.length === 0) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {BLOBS.map((blob, index) => {
        const track = picks[index % picks.length];
        const src = artworkSrc(track.artworkUrl, 300);
        return (
          <div
            key={index}
            className="absolute aspect-square rounded-full opacity-75 blur-[70px] saturate-150"
            style={{
              left: blob.left,
              top: blob.top,
              width: blob.size,
              background: src ? `center / cover url(${src})` : fallbackGradient(track.appleId),
            }}
          />
        );
      })}
      <div className="absolute inset-0 bg-[rgb(241_242_235/0.5)]" />
    </div>
  );
}
