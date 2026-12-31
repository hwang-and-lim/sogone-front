"use client";

import { useId, useState } from "react";
import { InlineScript } from "@/components/ui/InlineScript";
import { fallbackGradient } from "@/lib/artwork";

const FRONT_GRADIENT = fallbackGradient("sogone-b");
const BACK_GRADIENT = fallbackGradient("sogone-a");

/** 표지가 없거나 불러오지 못하면 아래에 깔린 그라데이션이 보여요 */
const background = (src: string | undefined, gradient: string) => (src ? `url("${src}"), ${gradient}` : gradient);

function pickTwo(covers: string[]) {
  const rest = [...covers];
  const [front] = rest.splice(Math.floor(Math.random() * rest.length), 1);
  return [front, rest[Math.floor(Math.random() * rest.length)]];
}

/** 화면이 그려지기 전에 pickTwo와 같은 일을 해요. HTML은 모두에게 같아서, 고르는 건 브라우저가 해야 해요 */
function pickScript(covers: string[], frontId: string, backId: string) {
  const data = JSON.stringify([covers, frontId, backId]).replaceAll("<", "\\u003c");
  return `{const [c,f,b]=${data};for(const i of [f,b]){const [u]=c.splice(Math.floor(Math.random()*c.length),1),e=document.getElementById(i);if(u&&e)e.style.backgroundImage='url("'+u+'"), '+e.style.backgroundImage}}`;
}

/** 기울어진 앨범 두 장. covers에서 열 때마다 다른 두 장을 골라요 */
export function RandomCovers({ covers }: { covers: string[] }) {
  const id = useId();
  const [frontId, backId] = [`${id}front`, `${id}back`];
  // 새로 불러왔을 때는 스크립트가 고른 표지가 그대로 남고, 화면 안에서 이동해 오면 여기서 고른 표지가 보여요
  const [[front, back]] = useState(() => (typeof window === "undefined" ? [] : pickTwo(covers)));

  return (
    <>
      <div
        id={backId}
        suppressHydrationWarning
        className="absolute left-[8px] top-[18px] size-[118px] -rotate-[8deg] bg-cover bg-center shadow-[0_12px_28px_rgb(21_25_26/0.22)]"
        style={{ backgroundImage: background(back, BACK_GRADIENT) }}
      />
      <div
        id={frontId}
        suppressHydrationWarning
        className="absolute left-[54px] top-[10px] size-[124px] rotate-[6deg] bg-cover bg-center shadow-[0_14px_32px_rgb(21_25_26/0.25)]"
        style={{ backgroundImage: background(front, FRONT_GRADIENT) }}
      />
      <InlineScript html={pickScript(covers, frontId, backId)} />
    </>
  );
}
