"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { unblockUser } from "../api";

export function UnblockButton({ userId, nickname, onDone }: { userId: number; nickname: string; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const unblock = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await unblockUser(userId);
      onDone();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex shrink-0 flex-col items-end gap-2">
      <Button variant="glass" onClick={unblock} loading={busy} aria-label={`${nickname} 차단 해제`} className="font-semibold">
        차단 해제
      </Button>
      {failed && (
        <p role="alert" className="text-[13px] font-semibold text-accent-strong">
          해제하지 못했어요. 다시 눌러 주세요.
        </p>
      )}
    </div>
  );
}
