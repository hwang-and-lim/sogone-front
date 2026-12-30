"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "./icons";

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/** 브라우저 기본 dialog로 만든 모달. Esc로 닫히고 포커스가 모달 안에 머물러요. data-autofocus가 있는 칸에 먼저 포커스를 줘요 */
export function Modal({ open, title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      className="glass-bar m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[480px] overflow-y-auto rounded-[28px] p-0 text-left text-ink backdrop:bg-[rgb(10_12_13/0.3)] backdrop:backdrop-blur-[1.5px]"
    >
      <div className="flex flex-col gap-2 p-6">
        <div className="flex items-center justify-between">
          <h2 id="modal-title" className="text-lg font-bold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="-mr-2 grid size-12 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        <div className="flex flex-col gap-6">{children}</div>
      </div>
    </dialog>
  );
}
