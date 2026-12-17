import Image from "next/image";
import { BrandLogo } from "./brand-logo";
import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow, Button, Eyebrow } from "./ui";
import { MarqueePause } from "./marquee-pause";
import { LoopClone } from "./loop-clone";
import { profile, testimonials } from "@/lib/site";

/* ───────────────────────── Work with me ───────────────────────── */

const ico = "size-5";

export const PATHS: {
  who: string;
  title: string;
  points: string[];
  note: string;
  cta: { label: string; href: string };
  icon: ReactNode;
}[] = [
  {
    who: "Founders & product teams",
    title: "Get an AI product designed — and shipped",
    points: ["AI Design Sprint: idea to clickable prototype in 24–48 hours", "Design + build: Figma to production Next.js / Flutter", "Fractional design lead for 0→1 and scale-ups"],
    note: "Most projects start with a 15-min call",
    cta: { label: "Book a discovery call", href: profile.bookCall },
    icon: (
      <svg viewBox="0 0 24 24" className={ico} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 19c2-6 6-10 14-14-1 7-5 12-11 14" />
        <path d="M9 15l-3 3M8 9.5 5 9l-2 2 4 1M14.5 16l.5 3-2 2-1-4" />
      </svg>
    ),
  },
  {
    who: "Hiring managers",
    title: "A senior designer who writes production code",
    points: ["Owns discovery, design systems and AI UX end to end", "Ships front-end with your engineers — fewer hand-off gaps", "Async-first, clear writing, overlap with US, EU & GCC hours"],
    note: "Responsibilities, stack and references",
    cta: { label: "See role fit", href: "/hire/" },
    icon: (
      <svg viewBox="0 0 24 24" className={ico} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="7" width="18" height="13" rx="2.5" />
        <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18" />
      </svg>
    ),
  },
  {
    who: "Recruiters",
    title: "The 30-second shortlist check",
    points: ["AI-Native Product Designer & Design Engineer", `Toptal Top 3% · ${profile.clutch.reviews} verified Clutch reviews`, "Products designed have raised $10M+"],
    note: "Open to select full-time & contract roles",
    cta: { label: "Email me", href: `mailto:${profile.email}?subject=Opportunity%20for%20Ali` },
    icon: (
      <svg viewBox="0 0 24 24" className={ico} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" />
        <path d="m20 20-4.2-4.2M8.5 11l1.8 1.8 3.4-3.6" />
      </svg>
    ),
  },
];

export function PathCard({ who, title, points, note, cta, icon, index }: (typeof PATHS)[number] & { index: number }) {
  const dark = index === 0;
  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-[20px] p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 sm:p-8 ${
        dark ? "bg-ink text-white shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]" : "border border-line bg-white hover:border-ink/20 hover:shadow-[0_24px_50px_-28px_rgb(0_0_0/0.3)]"
      }`}
    >
      {dark && <div aria-hidden="true" className="absolute -top-24 -right-20 size-64 rounded-full bg-[#2f5bea]/35 blur-3xl" />}
      <div className="relative flex items-center justify-between">
        <span className={`grid size-10 place-items-center rounded-xl sm:size-11 ${dark ? "bg-white/10 text-white" : "bg-surface text-ink"}`}>{icon}</span>
        <span className={`text-sm font-medium tabular-nums ${dark ? "text-white/40" : "text-ink/30"}`}>0{index + 1}</span>
      </div>
      <p className={`relative mt-5 text-sm font-medium sm:mt-7 ${dark ? "on-ink-accent" : "text-[#2f5bea] dark:text-[#8aa4ff]"}`}>{who}</p>
      <h3 className={`relative mt-1.5 text-[1.25rem] leading-snug sm:mt-2 sm:text-[1.35rem] font-semibold tracking-tight ${dark ? "!text-white" : "text-ink"}`}>{title}</h3>
      <ul className={`relative mt-5 space-y-2.5 text-[15px] sm:mt-6 sm:space-y-3 leading-snug ${dark ? "text-white/80" : "text-text"}`}>
        {points.map((pt) => (
          <li key={pt} className="flex gap-3">
            <svg viewBox="0 0 20 20" className={`mt-px size-5 shrink-0 ${dark ? "text-white" : "text-ink"}`} fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="9" className={dark ? "fill-white/10" : "fill-surface"} />
              <path d="m6.5 10.2 2.3 2.3 4.7-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {pt}
          </li>
        ))}
      </ul>
      <div className="relative mt-auto pt-6 sm:pt-8">
        <Button href={cta.href} variant={dark ? "white" : "ink"} className="w-full !justify-between !px-5">
          {cta.label}
          <Arrow />
        </Button>
        <p className={`mt-2 text-center text-xs sm:mt-3 ${dark ? "text-white/50" : "text-muted"}`}>{note}</p>
      </div>
    </div>
  );
}

/* ───────────────────────── Testimonials ───────────────────────── */

const AVATAR = ["#2f5bea", "#0FA58C", "#F5B301", "#6B3CF5", "#FF5A1F", "#0B3B5C"];
const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

function Stars({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex gap-0.5 text-[#ef4b3f] ${className}`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="size-4 fill-current">
          <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z" />
        </svg>
      ))}
    </span>
  );
}

type Quote = (typeof testimonials)[number];

// The review with a measurable result leads the first column.
const FEATURED = "Sabir Hussain";

function QuoteCard({ t, i }: { t: Quote; i: number }) {
  if (t.source === "Clutch" && t.name === FEATURED) {
    return (
      <figure className="relative flex flex-col overflow-hidden rounded-[16px] bg-[#2f5bea] p-6 text-white sm:p-7">
        <svg viewBox="0 0 32 24" className="h-6 w-8 text-white/40" fill="currentColor" aria-hidden="true">
          <path d="M0 24V14C0 6 4.5 1.3 12 0l1.3 3.2C9 4.6 7 7.3 6.8 11H13v13H0zm19 0V14c0-8 4.5-12.7 12-14l1.3 3.2C28 4.6 26 7.3 25.8 11H32v13H19z" />
        </svg>
        <blockquote className="mt-4 text-[1.15rem] leading-snug font-medium tracking-tight sm:mt-5 sm:text-[1.35rem]">{t.quote}</blockquote>
        <Person t={t} i={i} light />
      </figure>
    );
  }
  return (
    <figure className="flex flex-col rounded-[16px] border border-line bg-white p-6 transition-colors hover:border-ink/20">
      <blockquote className="text-[15px] leading-relaxed text-ink">“{t.quote}”</blockquote>
      <Person t={t} i={i} />
    </figure>
  );
}

/** One column of the vertical marquee: the list twice (second copy added in the browser), scrolled by half its height so it loops seamlessly. */
function QuoteColumn({ items, offset, duration, reverse = false, className = "" }: { items: Quote[]; offset: number; duration: number; reverse?: boolean; className?: string }) {
  return (
    <div className={`marquee-y-col ${className}`}>
      <div className={`marquee-y flex flex-col gap-4 ${reverse ? "marquee-y-reverse" : ""}`} style={{ animationDuration: `${duration}s` }}>
        <LoopClone className="flex flex-col gap-4">
          {items.map((t, i) => (
            <QuoteCard key={`${t.source}-${t.name}`} t={t} i={offset + i} />
          ))}
        </LoopClone>
      </div>
    </div>
  );
}

export function Testimonials() {
  // Interleave Clutch and LinkedIn so every column mixes both; featured Clutch review first.
  const featured = testimonials.filter((t) => t.source === "Clutch" && t.name === FEATURED);
  const clutch = testimonials.filter((t) => t.source === "Clutch" && t.name !== FEATURED);
  const linkedin = testimonials.filter((t) => t.source === "LinkedIn");
  const mixed: Quote[] = [...featured];
  for (let i = 0; i < Math.max(clutch.length, linkedin.length); i++) {
    if (linkedin[i]) mixed.push(linkedin[i]);
    if (clutch[i]) mixed.push(clutch[i]);
  }
  const colA = mixed.filter((_, i) => i % 2 === 0);
  const colB = mixed.filter((_, i) => i % 2 === 1);

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)] lg:gap-14">
      {/* Summary */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <Eyebrow>Clients &amp; teammates say</Eyebrow>
        <h2 className="mt-4 text-3xl leading-tight font-bold sm:text-4xl">What it&apos;s like to work with me</h2>
        <p className="mt-4 text-base leading-relaxed text-muted">Verified client reviews from Clutch and recommendations from people I&apos;ve worked with on LinkedIn. Short excerpts; the full text is on each profile.</p>
        <div className="mt-8 rounded-[16px] border border-line bg-white p-6">
          <div className="flex items-end gap-3">
            <span className="text-5xl leading-none font-semibold tracking-tight">{profile.clutch.rating}</span>
            <span className="pb-1">
              <Stars />
              <span className="mt-1 block text-sm text-muted">{profile.clutch.reviews} verified Clutch reviews</span>
            </span>
          </div>
          <a
            href={profile.socials.clutch}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-6 flex items-center justify-between border-t border-line pt-4 text-sm font-semibold text-ink"
          >
            <span className="inline-flex items-center gap-2">
              <BrandLogo src="/legacy/Clutch-Logo-1.webp" alt="Clutch" width={64} height={18} className="h-[18px] w-auto" />
              Read all reviews
            </span>
            <Arrow className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <a
            href={`${profile.socials.linkedin}details/recommendations/`}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-3 flex items-center justify-between border-t border-line pt-3 text-sm font-semibold text-ink"
          >
            <span className="inline-flex items-center gap-2">
              <LinkedInMark className="size-[18px] text-[#0a66c2]" />
              {linkedin.length} LinkedIn recommendations
            </span>
            <Arrow className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>

      {/* Phones: a still, swipeable row of full cards (nothing cut off, nothing moving while you read). */}
      <ul aria-label="Testimonials" className="m-rail sm:hidden">
        {mixed.map((t, i) => (
          <li key={`${t.source}-${t.name}`} className="flex [&>figure]:w-full">
            <QuoteCard t={t} i={i} />
          </li>
        ))}
      </ul>

      {/* Tablet and up: slow vertical marquee, two columns drifting in opposite directions.
          Pauses on hover, on keyboard focus, or with the pause button. */}
      <div className="hidden sm:block">
        <MarqueePause label="testimonials">
          <div className="marquee-y-wrap relative grid h-[640px] grid-cols-2 gap-4 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_10%,#000_90%,transparent)]">
            <QuoteColumn items={colA} offset={0} duration={colA.length * 7} />
            <QuoteColumn items={colB} offset={colA.length} duration={colB.length * 7} reverse />
          </div>
        </MarqueePause>
      </div>
    </div>
  );
}

function LinkedInMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden="true">
      <path d="M13.6 0H2.4A2.4 2.4 0 0 0 0 2.4v11.2A2.4 2.4 0 0 0 2.4 16h11.2a2.4 2.4 0 0 0 2.4-2.4V2.4A2.4 2.4 0 0 0 13.6 0ZM4.9 13.4H2.6V6h2.3v7.4ZM3.7 5a1.3 1.3 0 1 1 0-2.7 1.3 1.3 0 0 1 0 2.7Zm9.7 8.4h-2.3V9.8c0-.9 0-2-1.2-2s-1.4 1-1.4 1.9v3.7H6.2V6h2.2v1h.1c.3-.6 1.1-1.2 2.2-1.2 2.4 0 2.8 1.6 2.8 3.6v4Z" />
    </svg>
  );
}

function Person({ t, i, light = false }: { t: Quote; i: number; light?: boolean }) {
  return (
    <figcaption className="mt-auto flex items-center gap-3 pt-6">
      <span
        aria-hidden="true"
        className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold ${light ? "bg-white text-[#2f5bea]" : "text-white"}`}
        style={light ? undefined : { backgroundColor: AVATAR[i % AVATAR.length] }}
      >
        {initials(t.name)}
      </span>
      <span className="min-w-0 text-sm leading-tight">
        <span className={`block font-semibold ${light ? "text-white" : "text-ink"}`}>{t.name}</span>
        <span className={light ? "text-white/70" : "text-muted"}>{t.role}</span>
      </span>
      <span className={`ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-medium ${light ? "text-white/70" : "text-muted"}`}>
        {t.source === "LinkedIn" ? (
          <LinkedInMark className="size-3.5" />
        ) : (
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden="true">
            <path d="M8 1.5 13.5 4v4c0 3.2-2.3 5.6-5.5 6.5C4.8 13.6 2.5 11.2 2.5 8V4z" stroke="currentColor" strokeWidth="1.3" />
            <path d="m5.6 8 1.7 1.7 3.2-3.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        )}
        {t.source}
      </span>
    </figcaption>
  );
}

/* ───────────────────────── Writing ───────────────────────── */

type Post = { slug: string; title: string; date: string; excerpt: string; cover?: string; html: string };


export function LatestPosts({ posts }: { posts: Post[] }) {
  const [lead, ...more] = posts;
  if (!lead) return null;
  return (
    <div className="m-rail mt-10 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
      <Link href={`/blog/${lead.slug}/`} className="group flex flex-col overflow-hidden rounded-[16px] border border-line bg-white transition-shadow hover:shadow-[0_24px_50px_-28px_rgb(0_0_0/0.3)]">
        {lead.cover && (
          <div className="relative aspect-[16/9] overflow-hidden bg-surface">
            <Image src={lead.cover} alt="" quality={90} fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
          </div>
        )}
        <div className="flex flex-1 flex-col p-6 sm:p-7">
          <Meta date={lead.date} html={lead.html} />
          <h3 className="mt-3 text-2xl leading-snug font-semibold tracking-tight text-balance">{lead.title}</h3>
          <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-muted">{lead.excerpt}</p>
          <ReadMore />
        </div>
      </Link>
      <div className="m-rail-flat grid gap-5">
        {more.map((p) => (
          <Link
            key={p.slug}
            href={`/blog/${p.slug}/`}
            className="group flex flex-col overflow-hidden rounded-[16px] border border-line bg-white transition-shadow hover:shadow-[0_24px_50px_-28px_rgb(0_0_0/0.3)] sm:flex-row"
          >
            {p.cover && (
              <div className="relative aspect-[16/9] shrink-0 overflow-hidden bg-surface sm:m-3 sm:mr-0 sm:w-[46%] sm:self-center sm:rounded-[10px]">
                <Image src={p.cover} alt="" quality={90} fill sizes="(max-width: 640px) 100vw, 22vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              </div>
            )}
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <Meta date={p.date} html={p.html} />
              <h3 className="mt-2.5 text-lg leading-snug font-semibold tracking-tight">{p.title}</h3>
              <ReadMore />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const minutes = (html: string) => Math.max(1, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 230));

function Meta({ date, html }: { date: string; html: string }) {
  return (
    <p className="flex items-center gap-2 text-xs font-medium text-muted">
      <time dateTime={date}>{fmt(date)}</time>
      <span aria-hidden="true" className="size-1 rounded-full bg-ink/25" />
      {minutes(html)} min read
    </p>
  );
}

function ReadMore() {
  return (
    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-ink">
      Read article <Arrow className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </span>
  );
}
