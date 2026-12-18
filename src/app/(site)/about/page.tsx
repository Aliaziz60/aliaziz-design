import type { Metadata } from "next";
import { withOg } from "@/lib/meta";
import { BrandLogo } from "@/components/brand-logo";
import Image from "next/image";
import type { ReactNode } from "react";
import { AboutHero } from "@/components/about-hero";
import { CtaBand } from "@/components/cta-band";
import { ToolLogos } from "@/components/tool-logos";
import { Container, Eyebrow, SectionHeading } from "@/components/ui";
import { clientGroups, domains, profile, testimonials } from "@/lib/site";


export const metadata: Metadata = withOg({
  title: "About — AI-native product designer & design engineer",
  description: "Ali Aziz designs and ships AI, SaaS, health and fintech products. Toptal Top 3%. Works remotely across US, EU and GCC hours.",
  alternates: { canonical: "/about/" },
});

/** Bold for the words a skimmer should catch. */
function Hl({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-ink">{children}</strong>;
}

const SNAPS = [
  { src: "/hero/presenting-1.webp", alt: "Ali explaining a product flow to the team, screen behind him", caption: "Walking the team through a flow" },
  { src: "/hero/team-huddle.webp", alt: "Ali and teammates huddled around a phone, testing an app", caption: "Testing on real devices, together" },
  { src: "/hero/desk-focus.webp", alt: "Ali at his desk with headphones on, designing on a laptop", caption: "Headphones on, heads-down" },
  { src: "/hero/team-review.webp", alt: "Ali reviewing work on laptops with engineers at a standing table", caption: "Reviews at the build table" },
  { src: "/hero/desk-think.webp", alt: "Ali at his desk, thinking through a problem", caption: "Thinking it through first" },
  { src: "/hero/desk-smile.webp", alt: "Ali smiling and giving a thumbs-up at his desk", caption: "Ship day" },
];


export default function AboutPage() {
  const productCount = new Set(clientGroups.flatMap((g) => g.names)).size;
  const clutch = testimonials.find((t) => t.name === "Sabir Hussain");
  const linkedin = testimonials.find((t) => t.name === "Ali Nawaz");
  const linkedinCount = testimonials.filter((t) => t.source === "LinkedIn").length;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            url: `${profile.site}/about/`,
            mainEntity: { "@id": `${profile.site}/#person` },
            primaryImageOfPage: { "@type": "ImageObject", url: `${profile.site}/og/portrait.png`, width: 800, height: 800 },
          }),
        }}
      />
      <AboutHero />

      {/* Story */}
      <Container className="mt-20 sm:mt-24">
        <div id="story" className="grid scroll-mt-28 gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="max-w-3xl">
            <Eyebrow>My story</Eyebrow>
            <h2 className="mt-5 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">Where product design meets engineering</h2>
            <div className="mt-6 space-y-5 text-lg leading-relaxed text-text">
              <p>
                I&apos;m Ali Aziz, an <Hl>AI-native product designer and design engineer</Hl>. I take AI, <Hl>B2B SaaS</Hl> and complex workflow products from idea
                to production. I&apos;ve led design for <Hl>Spheron Network</Hl>, <Hl>Propchain</Hl>, <Hl>RevelAi Health</Hl> and <Hl>Betts Recruiting</Hl>, and
                co-founded <Hl>Beelingo.AI</Hl>, an AI operating system for schools.
              </p>
              <p>
                I don&apos;t stop at Figma. I run discovery, design the system, then build it with <Hl>Claude Code and Cursor</Hl> in Next.js, Flutter and
                Supabase, so <Hl>what ships matches what was designed</Hl> and ideas reach real users in weeks, not quarters.
              </p>
              <p>
                With AI features, I design the parts that decide whether people trust them: <Hl>explanations, failure states, human-in-the-loop controls</Hl> and
                the <Hl>evals</Hl> that prove quality before launch.
              </p>
              <p>
                Products I designed have raised <Hl>$10M+</Hl> from VCs including Protocol Labs and Ulu Ventures. In 2020 I founded{" "}
                <Hl>{profile.studio.name}</Hl>, a small design and engineering studio. Running it taught me to own scope, budget and delivery, not just
                screens. When I join a team full-time, that team gets my full focus.
              </p>
            </div>
          </div>
          <dl className="grid h-fit grid-cols-2 gap-3 lg:sticky lg:top-28">
            {[
              ["$10M+", "raised by products I designed"],
              ["Millions", "of visitors on The Dubai Mall app I redesigned"],
              ["7", "products I designed and coded myself"],
              [String(productCount), `products across ${clientGroups.length} industries`],
            ].map(([v, l]) => (
              <div key={l} className="rounded-[16px] bg-surface p-5">
                <dt className="sr-only">{l}</dt>
                <dd className="text-2xl font-semibold tracking-tight text-ink">{v}</dd>
                <dd className="mt-1 text-sm text-muted">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>

      {/* Snaps */}
      <section className="mt-24" aria-labelledby="snaps">
        <Container>
          <SectionHeading eyebrow="Behind the work" title={<span id="snaps">How I actually work</span>} lead="Reviews, device testing and plenty of heads-down time — with the team, not just handing files over." />
        </Container>
        <ul tabIndex={0} aria-label="Companies I have worked with" className="mx-auto mt-10 flex max-w-[1400px] snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:px-8 lg:grid lg:grid-cols-6 lg:overflow-visible">
          {SNAPS.map((s, i) => (
            <li key={s.src} className={`group w-[68vw] shrink-0 snap-start sm:w-[40vw] lg:w-auto ${i % 2 ? "lg:mt-10" : ""}`}>
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-surface">
                  <Image src={s.src} alt={s.alt} fill sizes="(max-width: 640px) 68vw, (max-width: 1024px) 40vw, 16vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                </div>
                <figcaption className="mt-3 text-sm font-medium text-ink">{s.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      {/* Toolkit */}
      <section className="mt-20 sm:mt-24">
        <Container>
          <SectionHeading eyebrow="Toolkit" title="Design-led, AI-accelerated, shipped in code" lead="Design and research first, AI to explore and build faster, and a production stack so nothing gets lost in hand-off." />
          <ToolLogos className="mt-10" />
          <p className="mt-6 text-[15px] text-muted">
            <span className="font-semibold text-ink">Domains:</span> {domains.join(" · ")}
          </p>
        </Container>
      </section>

      {/* Credentials */}
      <section className="mt-20 sm:mt-24">
        <Container>
          <SectionHeading eyebrow="Credentials" title="Vetted by platforms, backed by clients" lead="Independent screening, verified client reviews and recommendations from people I've built with." />

          <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
            {/* Toptal */}
            <a href={profile.socials.toptal} target="_blank" rel="noopener noreferrer" className="group relative flex flex-col overflow-hidden rounded-[20px] bg-ink p-6 text-white sm:p-7">
              <div aria-hidden="true" className="absolute -top-20 -right-16 size-56 rounded-full bg-[#204ECF]/50 blur-3xl" />
              <Image src="/legacy/toptal-icon.svg" alt="" width={22} height={28} className="relative h-7 w-auto" />
              <p className="relative mt-6 text-5xl sm:mt-8 sm:text-6xl font-semibold tracking-[-0.04em]">Top 3%</p>
              <p className="relative mt-2 text-[15px] leading-relaxed text-white/75">Toptal Verified Expert. Toptal accepts the top 3% of freelance talent who apply.</p>
              <span className="relative mt-auto inline-flex items-center gap-1 pt-6 text-sm font-semibold sm:pt-8">
                View my Toptal profile <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
              </span>
            </a>

            {/* Clutch */}
            <a href={profile.socials.clutch} target="_blank" rel="noopener noreferrer" className="group flex flex-col rounded-[20px] border border-line bg-white p-6 sm:p-7 transition-[border-color,box-shadow] hover:border-ink/20 hover:shadow-[0_20px_40px_-28px_rgb(0_0_0/0.35)]">
              <span className="self-start"><BrandLogo src="/legacy/Clutch-Logo-1.webp" alt="Clutch" width={90} height={26} className="h-6 w-auto" /></span>
              <p className="mt-6 flex items-end gap-3 sm:mt-8">
                <span className="text-5xl font-semibold tracking-[-0.04em] text-ink sm:text-6xl">{profile.clutch.rating}</span>
                <span className="mb-2 text-[#ef4b3f]" aria-label="out of 5 stars">★★★★★</span>
              </p>
              <p className="mt-2 text-[15px] text-muted">{profile.clutch.reviews} verified client reviews</p>
              {clutch && (
                <blockquote className="mt-4 border-l-2 border-line pl-4 text-[15px] leading-relaxed text-ink sm:mt-5">
                  <span className="line-clamp-4 sm:line-clamp-none">“{clutch.quote}”</span>
                  <footer className="mt-2 text-sm text-muted">
                    {clutch.name}, {clutch.role}
                  </footer>
                </blockquote>
              )}
              <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold sm:pt-6 text-ink">
                Read the reviews <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
              </span>
            </a>

            {/* LinkedIn */}
            <a href={profile.socials.linkedin} target="_blank" rel="noopener noreferrer" className="group flex flex-col rounded-[20px] border border-line bg-white p-6 sm:p-7 transition-[border-color,box-shadow] hover:border-ink/20 hover:shadow-[0_20px_40px_-28px_rgb(0_0_0/0.35)]">
              <span className="self-start"><BrandLogo src="/legacy/Linkedin-Logo.png" alt="LinkedIn" width={90} height={26} className="h-6 w-auto" /></span>
              <p className="mt-6 text-5xl font-semibold sm:mt-8 sm:text-6xl tracking-[-0.04em] text-ink">{linkedinCount}</p>
              <p className="mt-2 text-[15px] text-muted">recommendations from founders, engineers and design leads</p>
              {linkedin && (
                <blockquote className="mt-4 border-l-2 border-line pl-4 text-[15px] leading-relaxed text-ink sm:mt-5">
                  <span className="line-clamp-4 sm:line-clamp-none">“{linkedin.quote}”</span>
                  <footer className="mt-2 text-sm text-muted">
                    {linkedin.name}, {linkedin.role}
                  </footer>
                </blockquote>
              )}
              <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold sm:pt-6 text-ink">
                See all recommendations <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
              </span>
            </a>
          </div>

          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[1fr_1.2fr]">
            {/* Education: a short timeline */}
            <div className="rounded-[20px] border border-line bg-white p-6 sm:p-7">
              <h3 className="text-base font-semibold">Education</h3>
              <ol className="relative mt-5 space-y-5 border-l sm:space-y-6 border-line pl-6">
                {profile.education.map((e) => {
                  const m = e.match(/^(.*) — (.*?)(?: \((\d{4}–\d{2})\))?$/);
                  const [what, where, when] = m ? [m[1], m[2], m[3]] : [e, "", ""];
                  return (
                    <li key={e} className="relative">
                      <span aria-hidden="true" className="absolute top-1.5 -left-[29px] size-2.5 rounded-full border-2 border-white bg-ink ring-1 ring-line" />
                      {when && <p className="text-xs font-semibold text-muted tabular-nums">{when.replace("–", "–20")}</p>}
                      <p className="mt-1 text-[15px] font-semibold text-ink">{what}</p>
                      <p className="text-sm text-muted">{where}</p>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Certifications: issuer badge + name */}
            <div className="rounded-[20px] border border-line bg-white p-6 sm:p-7">
              <h3 className="text-base font-semibold">Certifications</h3>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {profile.certifications.map((c) => {
                  const [org, name] = c.includes(" — ") ? c.split(" — ") : ["IBM", c.replace(/^IBM /, "")];
                  return (
                    <li key={c} className="flex items-center gap-3 rounded-[14px] bg-surface p-3.5">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-[11px] font-bold text-ink ring-1 ring-line">{org === "LinkedIn" ? "in" : org}</span>
                      <span className="text-sm leading-snug font-medium text-ink">{name}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Studio */}
          <div className="mt-4 flex flex-col gap-6 rounded-[20px] bg-surface p-6 sm:p-7 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-muted">
                {profile.studio.role} · {profile.studio.name}, since {profile.studio.since}
              </p>
              <p className="mt-2 text-xl leading-snug font-semibold tracking-tight text-ink">{profile.studio.tagline}</p>
              <p className="mt-2 text-sm text-muted">{profile.credentials[2]}. Based in {profile.location}. {profile.values}</p>
            </div>
            <a href={profile.studio.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-white">
              Visit {profile.studio.name} ↗
            </a>
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
