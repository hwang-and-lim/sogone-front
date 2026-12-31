import { getImageProps } from "next/image";
import { ARTWORK_QUALITY } from "@/lib/artwork";
import { getLoginCovers } from "../covers";
import { RandomCovers } from "./RandomCovers";

/** 로그인 화면 위쪽의 기울어진 앨범 두 장과 뒤로 보이는 LP */
export async function CoverArt() {
  const artworks = await getLoginCovers();
  // 124px로 보이는 표지를 3배 화면에서도 선명하게. src에는 width의 두 배 크기가 들어가요
  const covers = artworks.map((src) => getImageProps({ src, alt: "", width: 186, height: 186, quality: ARTWORK_QUALITY }).props.src);

  return (
    <div aria-hidden className="relative h-[150px] w-[220px]">
      <div className="absolute left-[70px] top-[6px] size-[136px] rounded-full bg-[radial-gradient(circle,#e9e7df_0_6%,#3a3a3a_7%_15%,#1c1c1c_16%_100%)] shadow-lg" />
      <RandomCovers covers={covers} />
    </div>
  );
}
