import { mockMySummary } from "@/features/users/mock";
import { ApiError } from "@/lib/api/client";
import type { Page, Track } from "@/lib/api/types";
import type { CollectionCard, CollectionDetail, CollectionInput } from "./types";

type Stored = CollectionInput & { id: number; userId: number; tracks: Track[] };

const track = (index: number, title: string, artistName: string): Track => ({
  appleId: String(1_440_000_000 + index),
  title,
  artistName,
  albumTitle: title,
  artworkUrl: null,
  previewUrl: null,
});
const TRACKS = [
  track(1, "골목의 끝", "파도소리"),
  track(2, "초록 신호", "이른아침"),
  track(3, "Rainy Tuesday", "Moonlit Trio"),
  track(4, "느린 우체통", "코튼클럽"),
  track(5, "Paper Moon", "Lune"),
];

let nextId = 10;
let stored: Stored[] = [
  { id: 1, userId: 1, title: "비 오는 날", description: "창문을 열어 두고 듣는 곡들", isPublic: true, tracks: TRACKS },
  { id: 2, userId: 1, title: "아직 정리 안 한 곡", description: "", isPublic: false, tracks: TRACKS.slice(0, 1) },
  { id: 3, userId: 3, title: "퇴근길 플레이리스트", description: "", isPublic: true, tracks: TRACKS.slice(1) },
];

const userOf = (userId: number) => (userId === 1 ? { userId, ...mockMySummary() } : { userId, nickname: "포크덕후", profileImageUrl: null });

function find(id: number) {
  const found = stored.find((item) => item.id === id);
  if (!found) throw new ApiError(404, "COLLECTION_NOT_FOUND", "컬렉션을 찾을 수 없습니다.", null);
  return found;
}

const toCard = (item: Stored, containsTrack?: string): CollectionCard => ({
  collectionId: item.id,
  title: item.title,
  description: item.description || null,
  isPublic: item.isPublic,
  itemCount: item.tracks.length,
  coverArtworkUrls: item.tracks.slice(0, 4).map(({ artworkUrl }) => artworkUrl),
  user: userOf(item.userId),
  ...(containsTrack && { containsTrack: item.tracks.some(({ appleId }) => appleId === containsTrack) }),
});

export const mockMine = (containsTrack?: string) => stored.filter(({ userId }) => userId === 1).map((item) => toCard(item, containsTrack));

export function mockCollections(userId?: number): Page<CollectionCard> {
  const content = stored
    .filter((item) => (userId ? item.userId === userId : item.tracks.length >= 3) && (item.isPublic || userId === 1))
    .map((item) => toCard(item));
  return { content, page: 0, size: 20, totalElements: content.length, hasNext: false };
}

export function mockDetail(id: number): CollectionDetail {
  const item = find(id);
  return {
    collectionId: id,
    title: item.title,
    description: item.description || null,
    isPublic: item.isPublic,
    itemCount: item.tracks.length,
    user: userOf(item.userId),
    isMine: item.userId === 1,
    items: item.tracks.map((saved, index) => ({ track: saved, rating: null, myScore: index === 0 ? 8 : null })),
  };
}

export function mockCreate(input: CollectionInput, firstTrack?: Track) {
  const id = nextId++;
  stored = [{ ...input, id, userId: 1, tracks: firstTrack ? [firstTrack] : [] }, ...stored];
  return mockDetail(id);
}

export function mockUpdate(id: number, input: CollectionInput) {
  Object.assign(find(id), input);
}

export function mockDelete(id: number) {
  stored = stored.filter((item) => item.id !== id);
}

export function mockSetItem(id: number, item: Track, on: boolean) {
  const target = find(id);
  target.tracks = target.tracks.filter(({ appleId }) => appleId !== item.appleId);
  if (on) target.tracks.push(item);
}

export function mockReorder(id: number, appleIds: string[]) {
  const target = find(id);
  target.tracks = appleIds.flatMap((appleId) => target.tracks.filter((saved) => saved.appleId === appleId));
}
