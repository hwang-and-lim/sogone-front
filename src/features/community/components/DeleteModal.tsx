"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { communityErrorMessage } from "../errors";

type DeleteModalProps = { open: boolean; title: string; message: string; onClose: () => void; onDelete: () => Promise<void> };

/** 지우기 전에 한 번 더 물어봐요 */
export function DeleteModal({ open, title, message, onClose, onDelete }: DeleteModalProps) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      {open && <DeleteConfirm message={message} onClose={onClose} onDelete={onDelete} />}
    </Modal>
  );
}

function DeleteConfirm({ message, onClose, onDelete }: Omit<DeleteModalProps, "open" | "title">) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await onDelete();
    } catch (cause) {
      setError(communityErrorMessage(cause));
      setBusy(false);
    }
  };

  return (
    <>
      <p className="text-[15px] text-ink-sub">{message}</p>
      {error && (
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="glass" onClick={onClose} disabled={busy}>
          취소
        </Button>
        <Button onClick={confirm} loading={busy}>
          지우기
        </Button>
      </div>
    </>
  );
}
