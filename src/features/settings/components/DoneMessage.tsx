"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { leave } from "../leave";

type DoneMessageProps = { title: string; description: string; action: string };

/** 로그아웃된 뒤에 보여 주는 마지막 안내. 버튼을 누르면 로그인 화면으로 가요 */
export function DoneMessage({ title, description, action }: DoneMessageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  // 누른 버튼이 사라지니 안내로 포커스를 옮겨요
  useEffect(() => ref.current?.focus(), []);

  return (
    <>
      <div ref={ref} tabIndex={-1} className="flex flex-col gap-2 outline-none">
        <p className="text-[15px] font-bold">{title}</p>
        <p className="text-[15px] text-ink-sub">{description}</p>
      </div>
      <Button
        loading={busy}
        onClick={() => {
          setBusy(true);
          leave();
        }}
      >
        {action}
      </Button>
    </>
  );
}
