"use client";

import Image from "next/image";
import { useState } from "react";

type UserAvatarProps = {
  user: { nickname: string; profileImageUrl?: string | null };
  /** 크기와 글자 크기 */
  className: string;
};

/** 둥근 프로필 사진. 사진이 없거나 불러오지 못하면 닉네임 첫 글자를 보여 줘요 */
export function UserAvatar({ user, className }: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const src = user.profileImageUrl && user.profileImageUrl !== failedUrl ? user.profileImageUrl : null;
  return (
    <span aria-hidden className={`glass relative grid shrink-0 place-items-center overflow-hidden rounded-full font-bold ${className}`}>
      {src ? (
        // 서버가 이미 512px로 줄인 사진이고 주소도 정해져 있지 않아서 next/image로 다시 줄이지 않아요
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          referrerPolicy="no-referrer"
          className="object-cover"
          onError={() => setFailedUrl(src)}
        />
      ) : (
        user.nickname.slice(0, 1)
      )}
    </span>
  );
}
