import type { Metadata } from "next";
import { withOg } from "@/lib/meta";
import type { ReactNode } from "react";
import { CaseCard } from "@/components/cards";
import { BrandLogo } from "@/components/brand-logo";
import { ClientIndustries, LOGOS } from "@/components/client-industries";
import { CtaBand } from "@/components/cta-band";
import { LogoStrip } from "@/components/logo-strip";
import { Container, Eyebrow, SectionHeading } from "@/components/ui";
import { brandHighlights, brandWork, caseStudies, clientBrief, clientGroups, shipped, totals } from "@/lib/site";

export const metadata: Metadata = withOg({
  title: "Work — AI product design & engineering case studies",
  description: "Case studies from AI, SaaS, health, fintech, maritime and e-commerce products Ali Aziz designed and shipped — Beelingo, Propchain, RevelAi, Spheron, Qi Card and more.",
  alternates: { canonical: "/work/" },
});

// Counts come straight from the content files, so they stay true as work is added.

const ic = "size-5";
const pillars = (aiCount: number): { key: string; icon: ReactNode; value: number; label: string; delivered: string[]; can: string[] }[] => [
  {
    key: "Design",
    icon: (
      <svg viewBox="0 0 24 24" className={ic} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3 3 8l9 5 9-5-9-5Z" />
        <path d="m3 13 9 5 9-5" />
      </svg>
    ),
    value: caseStudies.length,
    label: "products designed end to end",
    delivered: ["The Dubai Mall app + design system", `${totals.deckTotal} pitch decks · ${totals.brandTotal} brands`, "Spheron deck behind a $7M+ raise"],
    can: ["Product strategy", "Design systems", "Research", "Prototyping"],
  },
  {
    key: "Code",
    icon: (
      <svg viewBox="0 0 24 24" className={ic} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />
      </svg>
    ),
    value: shipped.length,
    label: "products I wrote the code for",
    delivered: ["LeadShape — CRM SaaS in Next.js", "Digital Purser — offline-first Flutter app", "This site + its AI assistant"],
    can: ["Next.js / React", "Flutter", "Node.js", "Claude Code · Cursor"],
  },
  {
    key: "AI",
    icon: (
      <svg viewBox="0 0 24 24" className={ic} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M12 8l1.5 2.5L16 12l-2.5 1.5L12 16l-1.5-2.5L8 12l2.5-1.5Z" />
      </svg>
    ),
    value: aiCount,
    label: "AI products designed",
    delivered: ["PropAI — 60%+ adoption in 3 months", "Qi Card — 3x faster answers", "RevelAi — 2,000+ clinical users by Aug 2026"],
    can: ["Agentic UX", "LLM evals", "Human-in-the-loop", "AI failure states"],
  },
];

function Tick() {
  return (
    <svg viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

export default function WorkPage() {
  const aiStudies = caseStudies.filter((c) => c.aiLayer || c.sector.some((s) => s.startsWith("AI")));
  const clientCount = new Set(clientGroups.flatMap((g) => g.names)).size;
  const stores = clientGroups.find((g) => g.group.startsWith("E-commerce"))?.names ?? [];
  return (
    <>
      {/* First view: what I've delivered and what I can do, then who with */}
      <Container className="pt-12 sm:pt-14">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <Eyebrow>Work</Eyebrow>
            <h1 className="mt-4 max-w-3xl text-[2rem] leading-[1.1] font-semibold tracking-[-0.02em] text-balance sm:text-5xl">
              Designed, built and shipped — <span className="text-[#6f6f6a] dark:text-[#8e8e89]">with AI in the loop.</span>
            </h1>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-muted">One person across design, front-end code and AI UX — so what ships matches what was designed.</p>
        </div>

        <ul className="mt-9 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
          {pillars(aiStudies.length).map((p) => (
            <li key={p.key} className="flex flex-col rounded-[20px] border border-line bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <span className="grid size-9 place-items-center rounded-xl bg-surface text-ink">{p.icon}</span>
                  {p.key}
                </span>
              </div>
              <p className="mt-5 flex items-baseline gap-2.5">
                <span className="text-5xl leading-none font-semibold tracking-[-0.03em] text-ink tabular-nums">{p.value}</span>
                <span className="text-[15px] leading-snug font-medium text-ink/70">{p.label}</span>
              </p>
              <ul className="mt-5 mb-6 space-y-2 text-[15px] leading-snug text-ink">
                {p.delivered.map((d) => (
                  <li key={d} className="flex gap-2">
                    <Tick />
                    {d}
                  </li>
                ))}
              </ul>
              <p className="mt-auto border-t border-line pt-4 text-sm leading-snug text-muted">
                <span className="font-semibold text-ink">I can help with:</span> {p.can.join(" · ")}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-center gap-4 md:flex-row md:gap-8">
          <p className="shrink-0 text-sm font-medium text-muted">
            Teams I&apos;ve worked with <span className="text-ink">· {clientCount}+ companies</span>
          </p>
          <LogoStrip className="w-full min-w-0 flex-1" />
        </div>
      </Container>

      <section className="mt-20 sm:mt-24">
        <Container>
          <SectionHeading eyebrow="Case studies" title="Problem, decisions, AI layer, outcome" />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {caseStudies.map((c, i) => (
              <CaseCard key={c.slug} study={c} priority={i < 2} />
            ))}
          </div>
        </Container>
      </section>

      <section className="mt-24">
        <Container>
          <SectionHeading eyebrow="Built & shipped" title="Products I wrote the code for" lead="Designed and engineered end to end — mostly in private repos for clients and my studio." />
          <ul className="mt-10 divide-y divide-line rounded-[var(--radius)] border border-line bg-white">
            {shipped.map((s) => (
              <li key={s.name} className="flex flex-col gap-1 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-bold text-ink">
                    {"href" in s && s.href ? (
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="-my-2 inline-block py-2 hover:underline">
                        {s.name} ↗
                      </a>
                    ) : (
                      s.name
                    )}
                  </p>
                  <p className="text-sm text-muted">{s.what}</p>
                </div>
                <p className="text-sm font-medium text-ink/70">{s.stack}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {stores.length > 0 && (
        <section className="mt-24">
          <Container>
            <SectionHeading
              eyebrow="E-commerce"
              title="Online stores and brand websites"
              lead="I've also designed a lot of e-commerce: Shopify stores and brand websites, from product pages to a custom neon-sign builder."
            />
            <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-1 rounded-[var(--radius)] border border-line bg-white px-6 py-3 sm:grid-cols-2 lg:grid-cols-3">
              {stores.map((name) => {
                const b = clientBrief(name);
                const l = LOGOS[name];
                return (
                  <li key={name} className="py-3">
                    <div className="mb-2.5 flex h-10 items-center">
                      {l ? (
                        <BrandLogo src={`/legacy/${l[0]}`} alt="" width={l[1]} height={l[2]} className={`${l[3]} w-auto max-w-[180px] object-contain object-left`} />
                      ) : (
                        <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-surface text-sm font-semibold text-ink/70">{name.replace(/^The /, "").charAt(0)}</span>
                      )}
                    </div>
                    <p className="font-bold text-ink">{name}</p>
                    <p className="mt-0.5 text-sm leading-snug text-muted">{b ? (b.points[0] ?? b.intro) : "E-commerce project"}</p>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      {/* Decks & brand: numbers and names instead of big covers */}
      <section className="mt-24">
        <Container>
          <SectionHeading eyebrow="Decks & brand" title="Pitch decks and brand systems" />
          <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-3">
            {[
              [totals.deckTotal, "investor & pitch decks"],
              [totals.brandTotal, "brand identities & guidelines"],
              ["$7M+", "raised by Spheron with the deck"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-[20px] bg-surface p-6">
                <p className="text-4xl font-semibold tracking-[-0.03em] text-ink">{v}</p>
                <p className="mt-1.5 text-[15px] font-medium text-ink/70">{l}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[15px] leading-relaxed text-muted">
            Brands include{" "}
            {brandHighlights.map((n, i) => (
              <span key={n}>
                <span className="font-semibold text-ink">{n}</span>
                {i < brandHighlights.length - 1 ? ", " : ""}
              </span>
            ))}{" "}
            and many more.
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            <span className="text-ink/70">More examples: </span>
            {brandWork.map((b, i) => (
              <span key={b.img}>
                <span className="font-semibold text-ink">{b.name}</span> {b.kind.toLowerCase()}
                {i < brandWork.length - 1 ? " · " : ""}
              </span>
            ))}
          </p>
        </Container>
      </section>

      <section className="mt-24">
        <Container>
          <SectionHeading
            eyebrow="Clients"
            title={`${clientCount} products, plus many smaller projects`}
            lead={`Grouped by industry, across ${clientGroups.length} of them. A few products sit in two.`}
          />
          <div className="mt-8 sm:mt-10">
            <ClientIndustries />
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
