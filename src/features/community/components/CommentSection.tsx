"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ChevronDownIcon, PlusIcon } from "@/components/ui/icons";
import { LikeButton } from "@/components/ui/LikeButton";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { RowsSkeleton } from "@/features/explore/components/items";
import { LoadError } from "@/features/explore/components/PagedList";
import { MoreMenu } from "@/features/moderation/components/MoreMenu";
import { showReported, useHiddenBy } from "@/features/moderation/hidden";
import { timeAgo } from "@/lib/date";
import { type CommentSort, createComment, deleteComment, getComments, setCommentLike } from "../api";
import { communityErrorMessage } from "../errors";
import { removeFromThreads } from "../threads";
import { type CommentItem, type Picked, pickedItem, type PostDetail } from "../types";
import { DeleteModal } from "./DeleteModal";
import { MusicPickerModal } from "./MusicPickerModal";
import { MusicRow } from "./parts";
import { PickedList } from "./PickedList";

const MAX_LENGTH = 1000;
const MAX_TRACKS = 3;
const TOO_MANY = "댓글은 1분에 5개까지 쓸 수 있어요. 잠시 후 다시 시도해 주세요.";

type Loaded = { items: CommentItem[]; page: number; hasNext: boolean };

/** 겹치는 댓글은 새로 받은 것으로 바꿔요 */
const merge = (before: CommentItem[], next: CommentItem[]) => [
  ...new Map([...before, ...next].map((item) => [item.commentId, item])).values(),
];

/** 댓글 쓰기와 목록 (디자인: w-20-post) */
export function CommentSection({ post }: { post: PostDetail }) {
  const { postId } = post;
  const word = post.type === "REQUEST" ? "답변" : "댓글";
  const [sort, setSort] = useState<CommentSort>("OLDEST");
  const [list, setList] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<CommentItem | null>(null);
  // 쓰거나 지운 만큼 바로 고치고, 글을 다시 불러오면 서버의 개수를 보여 줘요
  const [counted, setCounted] = useState({ base: post.commentCount, value: post.commentCount });
  const count = counted.base === post.commentCount ? counted.value : post.commentCount;
  const addCount = (by: number) => setCounted({ base: post.commentCount, value: Math.max(0, count + by) });

  useEffect(() => {
    let ignore = false;
    getComments(postId, sort, 0).then(
      ({ content, page, hasNext }) => !ignore && setList({ items: content, page, hasNext }),
      () => !ignore && setFailed(true),
    );
    return () => {
      ignore = true;
    };
  }, [postId, sort, version]);

  const changeItems = (change: (items: CommentItem[]) => CommentItem[]) =>
    setList((prev) => prev && { ...prev, items: change(prev.items) });

  const loadMore = async () => {
    if (!list) return;
    setLoadingMore(true);
    setMoreFailed(false);
    try {
      const next = await getComments(postId, sort, list.page + 1);
      setList((prev) => prev && { items: merge(prev.items, next.content), page: next.page, hasNext: next.hasNext });
    } catch {
      setMoreFailed(true);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleCreated = (item: CommentItem, parentId: number | null) => {
    addCount(1);
    setReplyTo(null);
    changeItems((items) =>
      parentId === null
        ? merge(items, [item])
        : items.map((parent) => (parent.commentId === parentId ? { ...parent, replies: [...(parent.replies ?? []), item] } : parent)),
    );
  };

  const row = (item: CommentItem) => ({ item, isAuthor: item.user?.userId === post.user.userId, onDelete: () => setDeleting(item) });

  return (
    <section id="comments" aria-labelledby="comments-title" className="flex scroll-mt-24 flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <h2 id="comments-title" className="text-lg font-bold">
          {word} {count.toLocaleString("ko-KR")}
        </h2>
        <select
          aria-label={`${word} 정렬`}
          value={sort}
          onChange={(event) => {
            setList(null);
            setFailed(false);
            setSort(event.target.value as CommentSort);
          }}
          className="h-12 cursor-pointer bg-transparent text-[15px] text-ink-sub hover:text-ink"
        >
          <option value="OLDEST">등록순</option>
          <option value="POPULAR">공감순</option>
        </select>
      </div>

      <CommentForm postId={postId} parentId={null} label={`${word} 쓰기`} placeholder={`${word}을 남겨 주세요. 곡을 첨부할 수도 있어요.`} onCreated={handleCreated} />

      {!list && !failed && <RowsSkeleton label={`${word}을 불러오는 중`} rows={3} />}
      {!list && failed && (
        <LoadError
          message={`${word}을 불러오지 못했어요.`}
          onRetry={() => {
            setFailed(false);
            setVersion((prev) => prev + 1);
          }}
        />
      )}
      {list?.items.length === 0 && <p className="py-4 text-[15px] text-ink-sub">아직 {word}이 없어요.</p>}
      {list && list.items.length > 0 && (
        <ul className="flex flex-col gap-0.5 divide-y divide-line">
          {list.items.map((item) => (
            <li key={item.commentId} className="flex flex-col gap-2 py-4">
              <CommentRow {...row(item)} onReply={item.deleted ? undefined : () => setReplyTo(replyTo === item.commentId ? null : item.commentId)} replying={replyTo === item.commentId} />
              {((item.replies?.length ?? 0) > 0 || replyTo === item.commentId) && (
                <div className="ml-4 flex flex-col gap-4 border-l border-line pl-4 sm:ml-6">
                  {(item.replies?.length ?? 0) > 0 && (
                    <ul className="flex flex-col gap-0.5">
                      {item.replies?.map((reply) => (
                        <li key={reply.commentId}>
                          <CommentRow {...row(reply)} />
                        </li>
                      ))}
                    </ul>
                  )}
                  {replyTo === item.commentId && (
                    <CommentForm postId={postId} parentId={item.commentId} label="답글 쓰기" placeholder="답글을 남겨 주세요." onCreated={handleCreated} autoFocus />
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {moreFailed && (
        <p role="alert" className="text-center text-[15px] font-semibold text-accent-strong">
          불러오지 못했어요. 다시 눌러 주세요.
        </p>
      )}
      {list?.hasNext && (
        <Button variant="quiet" onClick={loadMore} loading={loadingMore} className="self-center">
          {loadingMore ? "불러오는 중" : "더 보기"}
          {!loadingMore && <ChevronDownIcon className="size-[18px]" />}
        </Button>
      )}

      <DeleteModal
        open={deleting !== null}
        title={`${word} 지우기`}
        message={`이 ${word}을 지울까요? 지우면 되돌릴 수 없어요.`}
        onClose={() => setDeleting(null)}
        onDelete={async () => {
          if (!deleting) return;
          await deleteComment(deleting.commentId);
          addCount(-1);
          changeItems((items) => removeFromThreads(items, deleting.commentId));
          setDeleting(null);
        }}
      />
    </section>
  );
}

type CommentRowProps = {
  item: CommentItem;
  isAuthor: boolean;
  onDelete: () => void;
  /** 답글에는 답글을 달 수 없어서 없어요 */
  onReply?: () => void;
  replying?: boolean;
};

function CommentRow({ item, isAuthor, onDelete, onReply, replying = false }: CommentRowProps) {
  const by = useHiddenBy()("COMMENT", item.commentId, item.user?.userId);
  if (by === "BLOCK") return <p className="py-2 text-[15px] text-ink-sub">차단한 사용자의 댓글이에요.</p>;
  if (by === "REPORT") {
    return (
      <p className="flex flex-wrap items-center gap-x-4 text-[15px] text-ink-sub">
        신고해서 숨긴 댓글이에요.
        <button type="button" onClick={() => showReported("COMMENT", item.commentId)} className="h-12 min-w-12 text-[13px] font-semibold hover:text-ink">
          다시 보기
        </button>
      </p>
    );
  }
  if (item.deleted) return <p className="py-2 text-[15px] text-ink-sub">지워진 댓글이에요.</p>;
  const nickname = item.user?.nickname ?? "알 수 없는 사용자";
  return (
    <div className="flex gap-2">
      <UserAvatar user={item.user ?? { nickname }} className="size-8 text-[13px]" />
      <div className="min-w-0 flex-1">
        <div className="flex min-h-8 flex-wrap items-center gap-x-2">
          {item.user ? (
            <Link href={`/users/${item.user.userId}`} prefetch={false} className="group -my-2 flex h-12 max-w-full min-w-12 items-center">
              <span className="truncate text-[15px] font-semibold group-hover:underline">{nickname}</span>
            </Link>
          ) : (
            <span className="text-[15px] font-semibold">{nickname}</span>
          )}
          {isAuthor && <span className="text-[13px] font-semibold text-accent-strong">작성자</span>}
          <time dateTime={item.createdAt} className="text-[13px] text-ink-sub">
            {timeAgo(item.createdAt)}
          </time>
          {item.user && !item.isMine && (
            <div className="ml-auto">
              <MoreMenu target={{ type: "COMMENT", id: item.commentId, user: item.user, preview: item.body }} />
            </div>
          )}
        </div>
        {item.body === null ? (
          <p className="text-[15px] text-ink-sub">가려진 댓글이에요.</p>
        ) : (
          <p className="text-[15px] leading-relaxed break-words whitespace-pre-line">{item.body}</p>
        )}
        {item.tracks.length > 0 && (
          <ul className="glass mt-2 rounded-card px-4">
            {item.tracks.map((track) => (
              <MusicRow key={track.appleId} item={{ kind: "TRACK", track }} />
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-x-4">
          <LikeButton
            liked={item.likedByMe}
            count={item.likeCount}
            onToggle={(liked) => setCommentLike(item.commentId, liked)}
            errorMessage={communityErrorMessage}
          />
          {onReply && (
            <button type="button" onClick={onReply} aria-expanded={replying} className="h-12 min-w-12 text-[13px] text-ink-sub hover:text-ink">
              {replying ? "답글 취소" : "답글"}
            </button>
          )}
          {item.isMine && (
            <button type="button" onClick={onDelete} className="h-12 min-w-12 text-[13px] text-ink-sub hover:text-ink">
              지우기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

type CommentFormProps = {
  postId: number;
  parentId: number | null;
  label: string;
  placeholder: string;
  onCreated: (item: CommentItem, parentId: number | null) => void;
  autoFocus?: boolean;
};

function CommentForm({ postId, parentId, label, placeholder, onCreated, autoFocus }: CommentFormProps) {
  const id = useId();
  const [body, setBody] = useState("");
  const [tracks, setTracks] = useState<Picked[]>([]);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const input = { body: body.trim(), parentId, trackAppleIds: tracks.map((item) => pickedItem(item).appleId) };
      const created = await createComment(postId, input, tracks);
      setBody("");
      setTracks([]);
      onCreated(created, parentId);
    } catch (cause) {
      setError(communityErrorMessage(cause, TOO_MANY));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        id={id}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        maxLength={MAX_LENGTH}
        rows={2}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="glass w-full resize-y rounded-btn p-4 text-[15px] leading-relaxed outline-none placeholder:text-ink-sub focus:outline-2 focus:outline-accent/50"
      />
      {tracks.length > 0 && <PickedList picked={tracks} onChange={setTracks} />}
      {error && (
        <p role="alert" className="text-[13px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <div className="flex justify-between gap-2">
        <Button variant="paper" onClick={() => setPicking(true)} disabled={saving}>
          <PlusIcon className="size-4" />곡 첨부
        </Button>
        <Button onClick={save} disabled={body.trim() === ""} loading={saving}>
          {saving ? "남기는 중" : "남기기"}
        </Button>
      </div>
      <MusicPickerModal open={picking} onClose={() => setPicking(false)} picked={tracks} onChange={setTracks} max={MAX_TRACKS} tracksOnly />
    </div>
  );
}
