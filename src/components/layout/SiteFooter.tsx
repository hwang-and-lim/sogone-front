import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/about", label: "서비스 소개" },
  { href: "/terms", label: "이용약관" },
  { href: "/privacy", label: "개인정보처리방침" },
  { href: "/support", label: "고객센터" },
] as const;

export function SiteFooter() {
  return (
    <footer className="page-container pb-10 pt-14">
      <div className="flex flex-col gap-4 border-t border-line pt-7 text-[13px] md:flex-row md:items-center md:justify-between">
        <nav aria-label="서비스 정보">
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-2 text-ink-sub">
            <li className="font-bold text-ink">소곤</li>
            {FOOTER_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} prefetch={false} className="hover:text-ink">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-ink-sub">곡 정보 제공: Apple Music, MusicBrainz</p>
      </div>
    </footer>
  );
}
