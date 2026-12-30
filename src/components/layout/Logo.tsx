import Image from "next/image";
import logo from "../../../public/logo/sogone-logo.png";

/** 워드마크. 밝은 배경용이에요 (어두운 배경에는 /logo/sogone-logo-light.png) */
export function Logo() {
  return <Image src={logo} alt="sogone" priority decoding="sync" className="h-6 w-auto sm:h-7" />;
}
