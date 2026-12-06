"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { restoreSession } from "@/lib/auth/session";

/** 로그인해야 볼 수 있는 화면. 확인하는 동안에는 아무것도 보여 주지 않고, 로그인 전이면 로그인 화면으로 보내요 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let ignore = false;
    restoreSession().then((ok) => {
      if (ignore) return;
      if (ok) setAllowed(true);
      else router.replace("/login");
    });
    return () => {
      ignore = true;
    };
  }, [router]);

  if (!allowed) {
    return (
      <div role="status" aria-label="로그인 확인 중" className="grid flex-1 place-items-center">
        <span className="size-6 animate-spin rounded-full border-2 border-ink/15 border-t-accent" />
      </div>
    );
  }
  return <>{children}</>;
}
