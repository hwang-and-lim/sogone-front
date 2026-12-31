import type { PostAttachment, PostCard } from "@/features/home/types";
import type { Album, Track, UserSummary } from "@/lib/api/types";

// API 문서 12장 커뮤니티

export type PostType = PostCard["type"];
export type PostSort = "HOT" | "LATEST" | "TASTE";
export type PostPeriod = "DAY" | "WEEK" | "MONTH";

/** 12-6 댓글. 답글이 남은 지운 댓글은 deleted: true이고 내용이 비어 있어요 */
export type CommentItem = {
  commentId: number;
  user: UserSummary | null;
  /** 지웠거나 신고로 가려졌으면 null */
  body: string | null;
  tracks: Track[];
  likeCount: number;
  likedByMe: boolean;
  isMine: boolean;
  deleted: boolean;
  createdAt: string;
  /** 답글에는 없어요 (답글은 한 단계만) */
  replies?: CommentItem[] | null;
};

/** 12-1 글 카드. bestComment는 찾아요 글에서 좋아요가 가장 많은 답변 */
export type CommunityPost = PostCard & { bestComment?: CommentItem | null };

/** 12-3 글 상세 */
export type PostDetail = Omit<PostCard, "bodyPreview"> & {
  body: string;
  /** 첨부한 곡으로 장르를 자동으로 골랐는지 */
  genreAuto: boolean;
  isMine: boolean;
  /** BLINDED는 신고로 가려진 내 글 */
  status: "NORMAL" | "BLINDED";
  updatedAt: string;
};

export type PostFilter = {
  type: PostType;
  /** 장르 slug나 "favorites"(즐겨찾는 장르). 없으면 전체 */
  genre: string | null;
  sort: PostSort;
  /** 인기순일 때만 써요 */
  period: PostPeriod;
  tag: string | null;
};

/** 글이나 댓글에 붙일 곡·앨범 */
export type Picked = { kind: "TRACK"; track: Track } | { kind: "ALBUM"; album: Album };

export type PostInput = {
  title: string;
  body: string;
  /** null이면 첨부한 곡의 장르로 정해져요. 고칠 때 null이면 그대로 둬요 */
  genreId: number | null;
  attachments: Picked[];
  tags: string[];
};

export const pickedItem = (picked: Picked | PostAttachment) => (picked.kind === "TRACK" ? picked.track : picked.album);
export const pickedKey = (picked: Picked | PostAttachment) => `${picked.kind}:${pickedItem(picked).appleId}`;
