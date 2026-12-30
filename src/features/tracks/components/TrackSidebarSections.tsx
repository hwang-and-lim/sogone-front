import Image from "next/image";
import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { ExternalIcon, HeartIcon } from "@/components/ui/icons";
import { reportListen, type ListenService } from "@/lib/api/events";
import type { PostCard, RatingDetail, StreamingLinks, TrackDetail } from "../types";
import { toFiveStars } from "../rating";

function SideHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-bold">{children}</h2>;
}

/** 별점 분포 (5점 → 1점). 가장 많은 두 칸은 진하게 */
export function RatingDistribution({ rating }: { rating: RatingDetail }) {
  const stars = toFiveStars(rating.histogram);
  const total = stars.reduce((sum, n) => sum + n, 0);
  const strong = [...stars].sort((a, b) => b - a).slice(0, 2);

  return (
    <section className="glass-card rounded-[20px] p-6">
      <SideHeading>별점 분포</SideHeading>
      <ul className="mt-2 flex flex-col gap-2">
        {[5, 4, 3, 2, 1].map((star) => {
          const n = stars[star - 1];
          const percent = total === 0 ? 0 : Math.round((n / total) * 100);
          return (
            <li key={star} className="flex items-center gap-2 text-[13px] text-muted">
              <span className="w-7 shrink-0">{star}점</span>
              <span className="glass h-2 flex-1 overflow-hidden rounded">
                <span
                  className={`block h-full rounded ${n > 0 && strong.includes(n) ? "bg-ink" : "bg-muted"}`}
                  style={{ width: `${percent}%` }}
                />
              </span>
              <span className="w-9 shrink-0 text-right tabular-nums">{percent}%</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function TopTags({ tags }: { tags: TrackDetail["topTags"] }) {
  if (tags.length === 0) return null;
  return (
    <section className="glass-card rounded-[20px] p-6">
      <SideHeading>많이 붙은 태그</SideHeading>
      <ul className="mt-2 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag.id}>
            <Link
              href={`/tags/${tag.id}`}
              prefetch={false}
              className="glass inline-flex h-12 items-center rounded-full px-4 text-[13px] font-medium ring-1 ring-line ring-inset hover:bg-white/60"
            >
              #{tag.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const SERVICES: { key: keyof StreamingLinks; service: ListenService; label: string; icon: string; className: string }[] = [
  { key: "youtubeMusic", service: "YOUTUBE_MUSIC", label: "유튜브 뮤직", icon: "/services/youtube-music.webp", className: "bg-white shadow-[inset_0_0_0_1.5px_rgb(255_0_0/0.45)]" },
  { key: "melon", service: "MELON", label: "멜론", icon: "/services/melon.svg", className: "bg-[#ddf7e4] shadow-[inset_0_0_0_1px_rgb(0_205_60/0.45)]" },
  { key: "appleMusic", service: "APPLE_MUSIC", label: "애플 뮤직", icon: "/services/apple-music.webp", className: "bg-[#ffe8eb] shadow-[inset_0_0_0_1px_rgb(250_36_60/0.4)]" },
  { key: "spotify", service: "SPOTIFY", label: "스포티파이", icon: "/services/spotify.svg", className: "bg-[#121212] text-white" },
];

/** 다른 앱에서 듣기. 서버가 만든 링크를 그대로 써요 */
export function ListenLinks({ appleId, links }: { appleId: string; links: StreamingLinks | null }) {
  return (
    <section className="glass-card rounded-[20px] p-6">
      <SideHeading>다른 앱에서 듣기</SideHeading>
      {links ? (
        <ul className="mt-2 grid grid-cols-2 gap-2">
          {SERVICES.map(({ key, service, label, icon, className }) =>
            links[key] ? (
              <li key={key}>
                <a
                  href={links[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => reportListen({ appleId, eventType: "OUTBOUND_CLICK", service, screen: "TRACK" })}
                  className={`flex h-12 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm md:px-2 font-bold transition hover:brightness-95 ${className}`}
                >
                  <Image src={icon} alt="" width={22} height={22} unoptimized className="size-[22px] shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{label}</span>
                  <ExternalIcon className="size-3 shrink-0 opacity-70" />
                </a>
              </li>
            ) : null,
          )}
        </ul>
      ) : (
        <p className="mt-2 text-[13px] text-muted">Apple Music에서 내려간 곡이라 링크를 보여 드릴 수 없어요.</p>
      )}
    </section>
  );
}

/** 이 곡이 추천된 글 */
export function RelatedPosts({ posts }: { posts: PostCard[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="glass-card rounded-[20px] p-6">
      <SideHeading>이 곡이 추천된 글</SideHeading>
      <ul>
        {posts.map((post) => {
          const first = post.attachments[0];
          const art = first?.kind === "TRACK" ? first.track : first?.album;
          return (
            <li key={post.postId}>
              <Link href={`/community/posts/${post.postId}`} prefetch={false} className="group flex gap-4 py-2">
                <div className="w-14 shrink-0">
                  <Artwork
                    seed={art?.appleId ?? String(post.postId)}
                    artworkUrl={art?.artworkUrl ?? null}
                    alt=""
                    size={120}
                    sizes="56px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[15px] font-medium group-hover:underline">{post.title}</p>
                  <p className="mt-2 text-[13px] text-ink-sub">
                    {post.user.nickname}님의 추천 {post.attachments.length}곡
                  </p>
                </div>
                <span className="flex shrink-0 h-6 items-center gap-2 text-[13px] text-muted">
                  <HeartIcon className="size-3.5" />
                  {post.likeCount}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
