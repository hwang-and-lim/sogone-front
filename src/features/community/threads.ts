import type { CommentItem } from "./types";

/** 답글이 있으면 자리만 남기고, 없으면 목록에서 빼요 (서버와 같은 규칙) */
export function removeFromThreads(list: CommentItem[], commentId: number): CommentItem[] {
  return list.flatMap((item): CommentItem[] => {
    if (item.commentId === commentId) {
      return item.replies?.length ? [{ ...item, user: null, body: null, tracks: [], deleted: true }] : [];
    }
    const replies = item.replies?.filter((reply) => reply.commentId !== commentId);
    if (item.deleted && replies?.length === 0) return [];
    return [{ ...item, replies }];
  });
}
