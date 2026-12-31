const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "3시간 전". 일주일이 지나면 날짜로 보여 줘요 */
export function timeAgo(iso: string) {
  const time = new Date(iso).getTime();
  const passed = Date.now() - time;
  if (passed < MINUTE) return "방금 전";
  if (passed < HOUR) return `${Math.floor(passed / MINUTE)}분 전`;
  if (passed < DAY) return `${Math.floor(passed / HOUR)}시간 전`;
  if (passed < 7 * DAY) return `${Math.floor(passed / DAY)}일 전`;
  return new Date(time).toLocaleDateString("ko-KR");
}
