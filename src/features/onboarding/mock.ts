import type { Track } from "@/lib/api/types";
import type { Artist, Genre, GenreArtists } from "./types";

const genre = (id: number, name: string, slug: string): Genre => ({ id, name, slug, children: [] });

export const mockGenres: Genre[] = [
  genre(1, "인디", "indie"),
  genre(2, "R&B", "rnb"),
  genre(3, "재즈", "jazz"),
  genre(4, "K-pop", "kpop"),
  genre(5, "힙합", "hiphop"),
  genre(6, "포크", "folk"),
  genre(7, "발라드", "ballad"),
  genre(8, "일렉트로닉", "electronic"),
  genre(9, "록", "rock"),
  genre(10, "시티팝", "citypop"),
  genre(11, "클래식", "classic"),
  genre(12, "J-pop", "jpop"),
];

const artist = (appleId: string, name: string): Artist => ({ appleId, name, artworkUrl: null });

const ARTISTS = [
  "온정원", "새벽세탁소", "해원", "무드살롱", "이서하", "윤가을", "하린",
  "이른아침", "코튼클럽", "Lune", "KIRA", "바다소년", "늦은산책", "도시의밤",
].map((name, index) => artist(`artist-${index + 1}`, name));

/** 고른 장르마다 아티스트를 몇 명씩 나눠 줘요 */
export function mockGenreArtists(genreIds: number[]): GenreArtists[] {
  return genreIds.map((id, index) => {
    const g = mockGenres.find((item) => item.id === id) ?? mockGenres[0];
    const start = (index * 5) % ARTISTS.length;
    return {
      genre: { id: g.id, name: g.name, slug: g.slug },
      artists: [...ARTISTS, ...ARTISTS].slice(start, start + 7),
    };
  });
}

export function mockSearchArtists(q: string): Artist[] {
  return ARTISTS.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()));
}

const TITLES = [
  "늦은 오후의 창", "창문을 열면", "저녁 산책", "파란 소음", "새벽 두 시",
  "우리가 모르는 계절", "빈 정류장", "여름의 끝", "작은 방", "오래된 노래",
];

const track = (appleId: string, title: string, artistName: string): Track => ({
  appleId,
  title,
  artistName,
  albumTitle: "바깥",
  artworkUrl: null,
  previewUrl: null,
});

export function mockArtistTracks(artistNames: string[]): Track[] {
  const names = artistNames.length > 0 ? artistNames : ["온정원"];
  return TITLES.map((title, index) =>
    track(`track-${index + 1}`, title, names[index % names.length]),
  );
}

export function mockSearchTracks(q: string): Track[] {
  return [1, 2, 3, 4].map((n) => track(`search-${q}-${n}`, `${q} ${n}`, ARTISTS[n].name));
}
