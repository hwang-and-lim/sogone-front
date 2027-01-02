"use client";

import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "./icons";

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  /** 내용이 많을 때 넓게 (640px) */
  wide?: boolean;
  children: ReactNode;
};

/** 브라우저 기본 dialog로 만든 모달. Esc로 닫히고 포커스가 모달 안에 머물러요. data-autofocus가 있는 칸에 먼저 포커스를 줘요 */
export function Modal({ open, title, onClose, wide = false, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // 모달을 연 채로 다른 페이지에 가면 닫아요. Next.js가 이전 화면을 숨겨 두기 때문에, 돌아왔을 때 열려 있지 않게 해요
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // 안에 띄운 다른 모달이 닫힐 때의 신호도 여기로 와서, 이 모달이 닫힐 때만 알려요
      onClose={(event) => event.target === event.currentTarget && onClose()}
      onClick={(event) => event.target === ref.current && onClose()}
      className={`glass-bar m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain card-28 p-0 [--card-p:24px] text-left text-ink backdrop:bg-[rgb(10_12_13/0.3)] backdrop:backdrop-blur-[1.5px] ${
        wide ? "max-w-[640px]" : "max-w-[480px]"
      }`}
    >
      <div className="flex flex-col gap-3 p-6">
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-bold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="-mr-2 grid size-12 place-items-center rounded-full text-ink-sub hover:bg-ink/5 hover:text-ink"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        <div className="flex flex-col gap-8">{children}</div>
      </div>
    </dialog>
  );
}
