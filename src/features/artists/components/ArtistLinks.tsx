import Link from "next/link";
import { Fragment } from "react";

/** 서버가 appleId를 주지 않으면 아티스트 화면으로 보낼 수 없어요 */
export type ArtistRef = { appleId?: string; name: string };

type Part = { text: string; appleId?: string };

/**
 * 표시 이름("온정원 & 해원")에서 아티스트 이름을 찾아 나눠요.
 * 한 명뿐이면 표시 이름 전체를, 여러 명인데 이름을 못 찾으면(표기가 다르면) 이름을 쉼표로 이어서 보여 줘요.
 */
export function splitArtists(displayName: string, artists: ArtistRef[]): Part[] {
  if (artists.length === 0) return [{ text: displayName }];
  if (artists.length === 1) return [{ text: displayName, appleId: artists[0].appleId }];

  const found: { start: number; end: number; appleId?: string }[] = [];
  // 긴 이름부터 찾아야 다른 이름 안에 든 짧은 이름과 헷갈리지 않아요
  for (const { name, appleId } of [...artists].sort((a, b) => b.name.length - a.name.length)) {
    let start = name ? displayName.indexOf(name) : -1;
    while (start !== -1 && found.some((f) => start < f.end && start + name.length > f.start)) {
      start = displayName.indexOf(name, start + 1);
    }
    if (start === -1) {
      return artists.flatMap((a, i) => [...(i > 0 ? [{ text: ", " }] : []), { text: a.name, appleId: a.appleId }]);
    }
    found.push({ start, end: start + name.length, appleId });
  }

  const parts: Part[] = [];
  let last = 0;
  for (const { start, end, appleId } of found.sort((a, b) => a.start - b.start)) {
    if (start > last) parts.push({ text: displayName.slice(last, start) });
    parts.push({ text: displayName.slice(start, end), appleId });
    last = end;
  }
  if (last < displayName.length) parts.push({ text: displayName.slice(last) });
  return parts;
}

/** 누르면 아티스트 상세로 가는 이름. 여러 명이면 이름마다 따로 연결해요. 누르는 영역은 위로 넓혀서 48px이에요 */
export function ArtistLinks({ displayName, artists }: { displayName: string; artists: ArtistRef[] }) {
  return splitArtists(displayName, artists).map(({ text, appleId }, index) =>
    appleId ? (
      <Link
        key={index}
        href={`/artists/${appleId}`}
        prefetch={false}
        className="relative inline-block leading-8 underline-offset-4 before:absolute before:bottom-0 before:left-0 before:h-12 before:w-full before:min-w-12 hover:underline"
      >
        {text}
      </Link>
    ) : (
      <Fragment key={index}>{text}</Fragment>
    ),
  );
}
