import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { HeartIcon } from "@/components/ui/icons";
import type { PostCard } from "../types";
import { SectionHeader } from "./SectionHeader";

export function CommunitySection({ title, posts }: { title: string; posts: PostCard[] }) {
  return (
    <section aria-labelledby="section-community">
      <SectionHeader id="section-community" title={title} moreHref="/community" />
      <ul className="grid gap-5 md:grid-cols-3 md:gap-5">
        {posts.map((post) => (
          <li key={post.postId}>
            <CommunityCard post={post} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function CommunityCard({ post }: { post: PostCard }) {
  const covers = post.attachments.slice(0, 3).map((a) => (a.kind === "TRACK" ? a.track : a.album));

  return (
    <Link
      href={`/community/posts/${post.postId}`}
      prefetch={false}
      className="group flex h-full flex-col glass-card rounded-[20px] p-5 transition hover:bg-white/60"
    >
      <div className="flex gap-2" aria-hidden>
        {covers.map((cover) => (
          <div key={cover.appleId} className="w-[44px]">
            <Artwork seed={cover.appleId} artworkUrl={cover.artworkUrl} alt="" size={120} sizes="44px" />
          </div>
        ))}
      </div>
      <p className="mt-3.5 line-clamp-2 text-[15px] font-bold text-ink group-hover:underline">{post.title}</p>
      <div className="mt-auto flex items-center justify-between pt-3 text-[13px] text-muted">
        <span>
          {post.user.nickname}님의 추천 {post.attachments.length}곡
        </span>
        <span className="inline-flex items-center gap-1">
          <HeartIcon className="size-4" />
          <span className="sr-only">좋아요</span>
          {post.likeCount.toLocaleString("ko-KR")}
        </span>
      </div>
    </Link>
  );
}
