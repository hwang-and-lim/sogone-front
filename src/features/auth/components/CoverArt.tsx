import { getImageProps } from "next/image";
import { getLoginCovers } from "../covers";
import { RandomCovers } from "./RandomCovers";

/** 로그인 화면 위쪽의 기울어진 앨범 두 장과 뒤로 보이는 LP */
export async function CoverArt() {
  const artworks = await getLoginCovers();
  // 화면에 보이는 크기의 두 배(2x)로 줄인 이미지 주소
  const covers = artworks.map((src) => getImageProps({ src, alt: "", width: 124, height: 124 }).props.src);

  return (
    <div aria-hidden className="relative h-[150px] w-[220px]">
      <div className="absolute left-[70px] top-[6px] size-[136px] rounded-full bg-[radial-gradient(circle,#e9e7df_0_6%,#3a3a3a_7%_15%,#1c1c1c_16%_100%)] shadow-lg" />
      <RandomCovers covers={covers} />
    </div>
  );
}
