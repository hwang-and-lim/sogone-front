"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Chips } from "@/components/ui/Chips";
import { DetailError } from "@/components/ui/DetailError";
import { PlusIcon } from "@/components/ui/icons";
import { TextField } from "@/components/ui/TextField";
import { getGenres } from "@/features/onboarding/api";
import { TagPicker } from "@/features/reviews/components/TagPicker";
import { MAX_TAGS } from "@/features/reviews/tags";
import { useAsync } from "@/hooks/useAsync";
import { createPost, getPost, updatePost } from "../api";
import { communityErrorMessage } from "../errors";
import type { Picked, PostDetail, PostType } from "../types";
import { MusicPickerModal } from "./MusicPickerModal";
import { POST_TYPES, typeLabel } from "./parts";
import { PickedList } from "./PickedList";
import { PostSkeleton } from "./PostView";

const MAX_TITLE = 150;
const MAX_BODY = 5000;
const MAX_ATTACHMENTS = 10;
const TOO_MANY = "글은 10분에 3개까지 쓸 수 있어요. 잠시 후 다시 시도해 주세요.";

/** 새 글쓰기 (디자인: w-21-write-post, m-21-write-post) */
export function WriteView({ initialType }: { initialType: string | undefined }) {
  // 등록하면 빈 화면으로 되돌려요. Next.js가 이 화면을 숨겨 두었다가 다시 보여 줄 수 있어요
  const [round, setRound] = useState(0);
  const type = POST_TYPES.find((item) => item.value === initialType)?.value ?? "RECOMMEND";
  return <PostForm key={round} post={null} initialType={type} onSaved={() => setRound((prev) => prev + 1)} />;
}

export function EditView({ postId }: { postId: string }) {
  const post = useAsync(useCallback(() => getPost(postId), [postId]));
  if (post.status === "loading") return <PostSkeleton />;
  if (post.status === "error" || !post.data.isMine) {
    return (
      <DetailError
        error={post.error}
        notFoundCode="POST_NOT_FOUND"
        notFoundTitle="지워졌거나 볼 수 없는 글이에요"
        failedTitle={post.data ? "내가 쓴 글만 고칠 수 있어요" : "글을 불러오지 못했어요"}
      />
    );
  }
  // 저장한 뒤 다시 들어오면 새 내용으로 시작해요
  return <PostForm key={post.data.updatedAt} post={post.data} initialType={post.data.type} />;
}

type PostFormProps = { post: PostDetail | null; initialType: PostType; onSaved?: () => void };

function PostForm({ post, initialType, onSaved }: PostFormProps) {
  const router = useRouter();
  const genres = useAsync(getGenres);
  const [type, setType] = useState(initialType);
  const [picked, setPicked] = useState<Picked[]>(post?.attachments ?? []);
  const [genreId, setGenreId] = useState<number | null>(post && !post.genreAuto ? (post.genre?.id ?? null) : null);
  const [title, setTitle] = useState(post?.title ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [tags, setTags] = useState<string[]>(post?.tags.map((tag) => tag.name) ?? []);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRecommend = type === "RECOMMEND";
  // 하위 장르로 쓴 글이면 목록에 없어서 함께 넣어요
  const options = genres.data ?? [];
  const extra = post?.genre && !options.some((genre) => genre.id === post.genre?.id) ? [post.genre] : [];
  // 장르를 직접 고른 글은 서버가 자동으로 되돌려 주지 않아요
  const canAuto = !post || post.genreAuto;
  const needsGenre = genreId === null && picked.length === 0 && !post;
  const autoLabel = isRecommend || picked.length > 0 ? "첨부한 곡으로 자동 선택" : post ? "지금 장르 그대로" : "장르를 골라 주세요";

  const missing = [
    isRecommend && picked.length === 0 && "추천할 곡",
    !isRecommend && needsGenre && "장르",
    title.trim() === "" && "제목",
    body.trim() === "" && (isRecommend ? "추천 이유" : "내용"),
  ].filter((item) => item !== false);

  const save = async () => {
    setSaving(true);
    setError(null);
    const input = { title: title.trim(), body: body.trim(), genreId, attachments: picked, tags };
    try {
      const saved = post ? await updatePost(post.postId, input) : await createPost(type, input);
      // 뒤로 가기를 눌렀을 때 쓰기 화면으로 돌아오지 않게 해요
      router.replace(`/community/posts/${saved.postId}`);
      onSaved?.();
    } catch (cause) {
      setError(communityErrorMessage(cause, TOO_MANY));
      setSaving(false);
    }
  };

  return (
    // 안에 태그 입력 form이 있어서(form은 겹칠 수 없어요) form 없이 버튼으로 저장해요
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8">
      <h1 className="text-[22px] font-extrabold tracking-tight sm:text-5xl sm:leading-tight">{post ? "글 고치기" : isRecommend ? "추천 글 쓰기" : "글쓰기"}</h1>

      <div className="flex flex-col gap-2">
        <h2 className="text-[13px] font-bold">글 종류</h2>
        {post ? <p className="text-[15px]">{typeLabel(type)}</p> : <Chips label="글 종류" options={POST_TYPES} value={type} onChange={setType} />}
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="flex flex-wrap items-baseline gap-x-2 text-[13px] font-bold">
          {isRecommend ? "추천할 곡" : "곡 첨부"}
          <span className="font-normal text-ink-sub">
            {!isRecommend && "선택, "}최대 {MAX_ATTACHMENTS}곡
          </span>
        </h2>
        {picked.length > 0 && <PickedList picked={picked} onChange={setPicked} sortable />}
        <Button variant="glass" onClick={() => setPicking(true)} disabled={saving} className="text-accent-strong">
          <PlusIcon className="size-4" />곡 검색해서 추가
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="post-genre" className="text-[13px] font-bold">
          장르
        </label>
        <div className="glass h-12 rounded-[14px] px-4 focus-within:outline-2 focus-within:outline-accent/50">
          <select
            id="post-genre"
            value={genreId ?? ""}
            onChange={(event) => setGenreId(event.target.value ? Number(event.target.value) : null)}
            className="h-full w-full cursor-pointer bg-transparent text-[15px] outline-none"
          >
            {canAuto && <option value="">{autoLabel}</option>}
            {[...extra, ...options].map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>
        {genres.status === "error" && (
          <p role="alert" className="text-[13px] text-accent-strong">
            장르를 불러오지 못했어요.{" "}
            <button type="button" onClick={genres.reload} className="h-12 font-semibold underline">
              다시 시도
            </button>
          </p>
        )}
      </div>

      <TextField
        label="제목"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={MAX_TITLE}
        placeholder={isRecommend ? "예: 비 오는 날 퇴근길에 듣는 재즈 몇 곡" : "제목을 입력해 주세요"}
      />

      <div className="flex flex-col gap-2">
        <label htmlFor="post-body" className="text-[13px] font-bold">
          {isRecommend ? "추천 이유" : "내용"}
        </label>
        <textarea
          id="post-body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={MAX_BODY}
          rows={7}
          placeholder={isRecommend ? "어떤 순간에 듣기 좋은지, 왜 좋아하는지 들려주세요." : "내용을 입력해 주세요."}
          className="glass w-full resize-y rounded-[14px] p-4 text-[15px] leading-relaxed outline-none placeholder:text-ink-sub focus:outline-2 focus:outline-accent/50"
        />
        <p className="text-right text-[13px] text-ink-sub">
          {body.length.toLocaleString("ko-KR")} / {MAX_BODY.toLocaleString("ko-KR")}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <h2 id="post-tags" className="flex flex-wrap items-baseline gap-x-2 text-[13px] font-bold">
          분위기 태그
          <span className="font-normal text-ink-sub">선택, {MAX_TAGS}개까지</span>
        </h2>
        <TagPicker appleId={picked.find((item) => item.kind === "TRACK")?.track.appleId ?? null} labelledBy="post-tags" selected={tags} onChange={setTags} />
      </div>

      {error && (
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 border-t border-line pt-6">
        {missing.length > 0 && <p className="text-[13px] text-ink-sub">채워 주세요: {missing.join(", ")}</p>}
        <div className="flex gap-2">
          <Button variant="glass" onClick={() => router.back()} disabled={saving}>
            취소
          </Button>
          <Button onClick={save} disabled={missing.length > 0} loading={saving}>
            {saving ? "저장하는 중" : post ? "저장하기" : "등록하기"}
          </Button>
        </div>
      </div>

      <MusicPickerModal open={picking} onClose={() => setPicking(false)} picked={picked} onChange={setPicked} max={MAX_ATTACHMENTS} />
    </div>
  );
}
