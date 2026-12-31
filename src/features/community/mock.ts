import { mockHome } from "@/features/home/mock";
import type { PostAttachment } from "@/features/home/types";
import { mockGenres } from "@/features/onboarding/mock";
import { mockPosts } from "@/features/tracks/mock";
import { mockMySummary } from "@/features/users/mock";
import { ApiError } from "@/lib/api/client";
import type { Page, Track } from "@/lib/api/types";
import type { CommentInput, CommentSort } from "./api";
import { removeFromThreads } from "./threads";
import { type CommentItem, type CommunityPost, type Picked, pickedItem, type PostDetail, type PostFilter, type PostInput, type PostType } from "./types";

// 백엔드 연동 전까지 쓰는 목 데이터. 새로고침하면 처음으로 돌아가요

const PAGE_SIZE = 5;
let nextId = 1000;

const track = (appleId: string, title: string, artistName: string): Track => ({
  appleId,
  title,
  artistName,
  albumTitle: title,
  artworkUrl: null,
  previewUrl: null,
});
const ago = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
const person = (userId: number, nickname: string) => ({ userId, nickname, profileImageUrl: null });
const me = () => ({ userId: 1, ...mockMySummary() });

const comment = (user: CommentItem["user"], body: string, hours: number, likeCount: number, tracks: Track[] = []): CommentItem => ({
  commentId: nextId++,
  user,
  body,
  tracks,
  likeCount,
  likedByMe: false,
  isMine: user?.userId === 1,
  deleted: false,
  createdAt: ago(hours),
  replies: [],
});

const seedPost = (postId: number, type: PostType, genre: number, title: string, body: string, user: [number, string], likeCount: number, commentCount: number): PostDetail => ({
  postId,
  type,
  genre: mockGenres[genre],
  genreAuto: false,
  title,
  body,
  user: { ...person(...user), hitRate: null },
  attachments: [],
  tags: [],
  likeCount,
  commentCount,
  wishlistCount: 0,
  likedByMe: false,
  isMine: false,
  status: "NORMAL",
  createdAt: ago(postId % 40),
  updatedAt: ago(postId % 40),
});

const BODY = "버스 창에 빗방울 맺힐 때 꺼내 듣는 곡들이에요. 조용한 곡 위주로 골랐고, 마지막 곡은 보컬이 있어요.\n\n첫 곡은 드럼 브러시 소리가 빗소리처럼 들려서 좋아해요.";

let posts: PostDetail[] = [
  ...[...mockHome.community.posts, ...mockPosts].map((card): PostDetail => ({
    postId: card.postId,
    type: card.type,
    genre: card.genre,
    genreAuto: true,
    title: card.title,
    body: BODY,
    user: card.user,
    attachments: card.attachments,
    tags: card.tags,
    likeCount: card.likeCount,
    commentCount: card.commentCount,
    wishlistCount: card.wishlistCount,
    likedByMe: card.likedByMe,
    isMine: false,
    status: "NORMAL",
    createdAt: card.createdAt,
    updatedAt: card.createdAt,
  })),
  ...Array.from({ length: 4 }, (_, index) => ({
    ...seedPost(120 + index, "RECOMMEND", index, `밤에 듣는 플레이리스트 ${index + 1}`, BODY, [30 + index, "초여름"], 20 - index, 0),
    attachments: mockHome.community.posts[0].attachments.slice(0, 2),
  })),
  seedPost(201, "REQUEST", 0, "겨울 새벽에 듣기 좋은 시티팝 있을까요?", "출근이 6시라 깜깜할 때 나가는데, 너무 신나지 않은 시티팝 찾고 있어요.", [40, "코튼캔디"], 41, 3),
  seedPost(202, "REQUEST", 1, "「파란 소음」이랑 비슷한 분위기 곡 추천해 주세요", "베이스가 둥둥 깔리는 느낌이 좋아요.", [41, "감자칩"], 12, 0),
  seedPost(301, "TALK", 2, "온정원 2집 바이닐 재발매 소식 들으셨어요?", "지난번엔 일주일 만에 품절됐는데 이번엔 수량이 좀 넉넉하다고 하네요.", [42, "레코드수집가"], 88, 0),
];

const comments = new Map<number, CommentItem[]>([
  [
    201,
    [
      comment(person(43, "하루끝"), "이 곡 추천해요. 새벽 도로에서 듣기 좋아요.", 2, 12, [track("mock-c1", "새벽 고속도로", "네온사인 클럽")]),
      { ...comment(person(41, "감자칩"), "저도 궁금해요!", 1, 1), replies: [comment(person(40, "코튼캔디"), "같이 기다려 봐요.", 0.5, 0)] },
    ],
  ],
]);

const notFound = (code: string) => new ApiError(404, code, "찾을 수 없어요.", null);

function find(postId: number) {
  const post = posts.find((item) => item.postId === postId);
  if (!post) throw notFound("POST_NOT_FOUND");
  return post;
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 200));

export async function mockPostPage(filter: PostFilter, page: number): Promise<Page<CommunityPost>> {
  await wait();
  const favorites = mockGenres.slice(0, 3).map((genre) => genre.slug);
  const matched = posts.filter(
    (post) =>
      post.type === filter.type &&
      (!filter.genre || (filter.genre === "favorites" ? favorites.includes(post.genre?.slug ?? "") : post.genre?.slug === filter.genre)) &&
      (!filter.tag || post.tags.some((tag) => tag.name === filter.tag)),
  );
  const sorted = matched.toSorted((a, b) => (filter.sort === "LATEST" ? b.createdAt.localeCompare(a.createdAt) : b.likeCount - a.likeCount));
  const content = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(({ body, ...post }): CommunityPost => ({
    ...post,
    bodyPreview: body.slice(0, 120),
    bestComment: post.type === "REQUEST" ? (comments.get(post.postId)?.find((item) => item.likeCount > 0 && !item.deleted) ?? null) : null,
  }));
  return { content, page, size: PAGE_SIZE, totalElements: sorted.length, hasNext: (page + 1) * PAGE_SIZE < sorted.length };
}

export async function mockPost(postId: string) {
  await wait();
  return { ...find(Number(postId)) };
}

function applyInput(input: PostInput) {
  return {
    title: input.title,
    body: input.body,
    tags: input.tags.map((name) => ({ id: nextId++, name })),
    attachments: input.attachments.map((picked, index): PostAttachment =>
      picked.kind === "TRACK"
        ? { position: index + 1, kind: "TRACK", track: picked.track, album: null, authorScore: 9, myScore: 9, inWishlist: false }
        : { position: index + 1, kind: "ALBUM", track: null, album: picked.album, authorScore: null },
    ),
  };
}

export async function mockCreatePost(type: PostType, input: PostInput) {
  await wait();
  const now = new Date().toISOString();
  const post: PostDetail = {
    ...seedPost(nextId++, type, 0, "", "", [1, mockMySummary().nickname], 0, 0),
    ...applyInput(input),
    genre: mockGenres.find((genre) => genre.id === input.genreId) ?? mockGenres[0],
    genreAuto: input.genreId === null,
    isMine: true,
    createdAt: now,
    updatedAt: now,
  };
  posts = [post, ...posts];
  return post;
}

export async function mockUpdatePost(postId: number, input: PostInput) {
  await wait();
  const before = find(postId);
  const genre = mockGenres.find((item) => item.id === input.genreId);
  const after = { ...before, ...applyInput(input), genre: genre ?? before.genre, genreAuto: genre ? false : before.genreAuto, updatedAt: new Date().toISOString() };
  posts = posts.map((post) => (post.postId === postId ? after : post));
  return after;
}

export async function mockDeletePost(postId: number) {
  await wait();
  posts = posts.filter((post) => post.postId !== postId);
}

export async function mockLikePost(postId: number, liked: boolean) {
  const post = find(postId);
  const likeCount = post.likeCount + (liked ? 1 : -1);
  posts = posts.map((item) => (item.postId === postId ? { ...item, likeCount, likedByMe: liked } : item));
  return { likeCount, liked };
}

export async function mockComments(postId: number, sort: CommentSort): Promise<Page<CommentItem>> {
  await wait();
  const list = comments.get(postId) ?? [];
  const content = sort === "POPULAR" ? list.toSorted((a, b) => b.likeCount - a.likeCount) : [...list];
  return { content, page: 0, size: 20, totalElements: content.length, hasNext: false };
}

const changeCount = (postId: number, by: number) => {
  posts = posts.map((post) => (post.postId === postId ? { ...post, commentCount: post.commentCount + by } : post));
};

export async function mockCreateComment(postId: number, input: CommentInput, attached: Picked[]) {
  await wait();
  const item = comment(me(), input.body, 0, 0, attached.map(pickedItem) as Track[]);
  const list = comments.get(postId) ?? [];
  comments.set(
    postId,
    input.parentId === null
      ? [...list, item]
      : list.map((parent) => (parent.commentId === input.parentId ? { ...parent, replies: [...(parent.replies ?? []), item] } : parent)),
  );
  changeCount(postId, 1);
  return item;
}

export async function mockDeleteComment(commentId: number) {
  await wait();
  for (const [postId, list] of comments) {
    if (!list.some((item) => item.commentId === commentId || item.replies?.some((reply) => reply.commentId === commentId))) continue;
    comments.set(postId, removeFromThreads(list, commentId));
    changeCount(postId, -1);
  }
}

export async function mockLikeComment(commentId: number, liked: boolean) {
  let likeCount = 0;
  const change = (item: CommentItem): CommentItem => {
    if (item.commentId !== commentId) return { ...item, replies: item.replies?.map(change) };
    likeCount = item.likeCount + (liked ? 1 : -1);
    return { ...item, likeCount, likedByMe: liked };
  };
  for (const [postId, list] of comments) comments.set(postId, list.map(change));
  return { likeCount, liked };
}
