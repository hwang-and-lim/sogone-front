import { logout } from "@/features/auth/api";

/** 이 기기에 남은 로그인 정보를 지우고 로그인 화면으로 가요 */
export async function leave() {
  await logout();
  // 화면에 남아 있는 내 정보까지 지우려고 새로 불러와요
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/login");
}
