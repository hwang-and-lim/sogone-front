"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { logout } from "@/features/auth/api";

export function LogoutButton() {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    setBusy(true);
    await logout();
    // 화면에 남아 있는 내 정보까지 지우려고 새로 불러와요
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  };

  return (
    <Button variant="glass" onClick={handleClick} loading={busy} className="self-center font-semibold">
      로그아웃
    </Button>
  );
}
