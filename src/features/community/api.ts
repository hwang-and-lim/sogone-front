import type { LikeResult } from "@/components/ui/LikeButton";
import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { Page } from "@/lib/api/types";
import {
  mockComments,
  mockCreateComment,
  mockCreatePost,
  mockDeleteComment,
  mockDeletePost,
  mockLikeComment,
  mockLikePost,
  mockPost,
  mockPostPage,
  mockUpdatePost,
} from "./mock";
import type { CommentItem, CommunityPost, Picked, PostDetail, PostFilter, PostInput, PostType } from "./types";

/** 12-1 글 목록 */
export async function getPosts(filter: PostFilter, page: number): Promise<Page<CommunityPost>> {
  if (USE_MOCK) return mockPostPage(filter, page);
  const params = new URLSearchParams({ type: filter.type, sort: filter.sort, page: String(page), size: "20" });
  if (filter.sort === "HOT") params.set("period", filter.period);
  if (filter.genre) params.set("genre", filter.genre);
  if (filter.tag) params.set("tag", filter.tag);
  return apiFetch<Page<CommunityPost>>(`/api/posts?${params}`);
}

/** 12-3 글 상세. 없거나 지운 글이면 404 POST_NOT_FOUND */
export async function getPost(postId: string): Promise<PostDetail> {
  if (USE_MOCK) return mockPost(postId);
  return apiFetch<PostDetail>(`/api/posts/${encodeURIComponent(postId)}`);
}

function toBody({ attachments, ...rest }: PostInput) {
  const toAttachment = (picked: Picked) =>
    picked.kind === "TRACK" ? { trackAppleId: picked.track.appleId } : { albumAppleId: picked.album.appleId };
  return { ...rest, attachments: attachments.map(toAttachment) };
}

/** 12-2 글쓰기. 10분에 3개까지 */
export async function createPost(type: PostType, input: PostInput): Promise<PostDetail> {
  if (USE_MOCK) return mockCreatePost(type, input);
  return apiFetch<PostDetail>("/api/posts", { method: "POST", body: { type, ...toBody(input) } });
}

/** 12-4 고치기. 글 종류는 바꿀 수 없고, 첨부와 태그는 통째로 바뀌어요 */
export async function updatePost(postId: number, input: PostInput): Promise<PostDetail> {
  if (USE_MOCK) return mockUpdatePost(postId, input);
  return apiFetch<PostDetail>(`/api/posts/${postId}`, { method: "PATCH", body: toBody(input) });
}

export async function deletePost(postId: number) {
  if (USE_MOCK) return mockDeletePost(postId);
  await apiFetch<void>(`/api/posts/${postId}`, { method: "DELETE" });
}

export async function setPostLike(postId: number, liked: boolean): Promise<LikeResult> {
  if (USE_MOCK) return mockLikePost(postId, liked);
  return apiFetch<LikeResult>(`/api/posts/${postId}/like`, { method: liked ? "PUT" : "DELETE" });
}

export type CommentSort = "OLDEST" | "POPULAR";

/** 12-6 댓글 목록. 답글은 댓글 안에 모두 들어 있어요 */
export async function getComments(postId: number, sort: CommentSort, page: number): Promise<Page<CommentItem>> {
  if (USE_MOCK) return mockComments(postId, sort);
  return apiFetch<Page<CommentItem>>(`/api/posts/${postId}/comments?sort=${sort}&page=${page}&size=20`);
}

export type CommentInput = { body: string; parentId: number | null; trackAppleIds: string[] };

/** 12-7 댓글 쓰기. 1분에 5개까지 */
export async function createComment(postId: number, input: CommentInput, attached: Picked[]): Promise<CommentItem> {
  if (USE_MOCK) return mockCreateComment(postId, input, attached);
  return apiFetch<CommentItem>(`/api/posts/${postId}/comments`, { method: "POST", body: input });
}

export async function deleteComment(commentId: number) {
  if (USE_MOCK) return mockDeleteComment(commentId);
  await apiFetch<void>(`/api/comments/${commentId}`, { method: "DELETE" });
}

export async function setCommentLike(commentId: number, liked: boolean): Promise<LikeResult> {
  if (USE_MOCK) return mockLikeComment(commentId, liked);
  return apiFetch<LikeResult>(`/api/comments/${commentId}/like`, { method: liked ? "PUT" : "DELETE" });
}
