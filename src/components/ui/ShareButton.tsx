"use client";

import { useState } from "react";
import { ExternalIcon } from "./icons";

/** 지금 화면의 링크를 공유해요. 공유 창이 없는 브라우저에서는 링크를 복사해요 */
export function ShareButton({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  const share = async () => {
    const url = window.location.href.split("#")[0];
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("링크를 복사했어요");
      }
    } catch (cause) {
      // 공유 창을 그냥 닫은 것은 오류가 아니에요
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setMessage("공유하지 못했어요. 주소창의 링크를 복사해 주세요");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={share} className="inline-flex h-12 min-w-12 items-center gap-2 text-[13px] text-ink-sub hover:text-ink">
        <ExternalIcon className="size-4" />
        공유
      </button>
      <p role="status" className="text-[13px] text-ink-sub">
        {message}
      </p>
    </div>
  );
}
