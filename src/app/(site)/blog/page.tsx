import type { Metadata } from "next";
import { withOg } from "@/lib/meta";
import Image from "next/image";
import Link from "next/link";
import { Arrow, Container, SectionHeading } from "@/components/ui";
import { fmtDate, readMinutes, topicOf } from "@/lib/posts";
import { sortedPosts } from "@/lib/site";

export const metadata: Metadata = withOg({
  title: "Writing — AI product design notes",
  description: "Articles by Ali Aziz on AI product design, AI failure UX, SaaS onboarding and design process.",
  alternates: { canonical: "/blog/" },
});

export default function BlogPage() {
  const [hero, ...rest] = sortedPosts;
  return (
    <Container className="pt-16">
      <SectionHeading as="h1" eyebrow="Writing" title="Notes on AI product design" lead="What I learn designing and shipping AI products — patterns, mistakes and process." />

      {/* Hero post */}
      {hero && (
        <Link
          href={`/blog/${hero.slug}/`}
          className="group mt-12 grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[24px] border border-line bg-white transition-shadow hover:shadow-[0_30px_60px_-34px_rgb(0_0_0/0.35)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]"
        >
          {hero.cover && (
            <div className="relative aspect-[16/9] overflow-hidden bg-surface lg:self-start">
              <Image src={hero.cover} alt="" fill priority quality={90} sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            </div>
          )}
          <div className="flex flex-col justify-center p-7 sm:p-8 lg:py-7">
            <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">Latest article</p>
            <h2 className="mt-3 text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.02em] text-balance sm:text-[2rem]">{hero.title}</h2>
            <p className="mt-3 line-clamp-2 text-base leading-relaxed text-muted">{hero.excerpt}</p>
            <p className="mt-4 text-sm text-muted">
              {topicOf(hero)} · {fmtDate(hero.date, "long")} · {readMinutes(hero.html)} min read
            </p>
            <span className="inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-ink">
              Read the article <Arrow className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </Link>
      )}

      <h2 className="mt-16 text-sm font-semibold text-muted">More articles</h2>
      <ul className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}/`} className="group flex h-full flex-col overflow-hidden rounded-[var(--radius)] border border-line bg-white transition-shadow hover:shadow-[var(--shadow-card)]">
              {p.cover && (
                <div className="relative aspect-[16/9] overflow-hidden bg-surface">
                  <Image src={p.cover} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs text-muted">
                  {topicOf(p)} · {fmtDate(p.date, "long")} · {readMinutes(p.html)} min read
                </p>
                <h3 className="mt-2 text-lg leading-snug font-bold">{p.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted">{p.excerpt}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
