export function Greeting({ nickname, ratingCount }: { nickname: string; ratingCount: number }) {
  return (
    <p className="text-[15px] text-ink-sub">
      <strong className="font-bold text-ink">{nickname}님</strong>, 안녕하세요. 지금까지{" "}
      <strong className="font-bold text-ink">{ratingCount.toLocaleString("ko-KR")}곡</strong> 평가했어요.
    </p>
  );
}
