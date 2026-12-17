import type { Metadata } from "next";
import { withOg } from "@/lib/meta";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseCard, CaseCover } from "@/components/cards";
import { CtaBand } from "@/components/cta-band";
import { Container, Eyebrow, Tag } from "@/components/ui";
import { breadcrumb, ldJson } from "@/lib/schema";
import { caseStudies, getCaseStudy, profile } from "@/lib/site";

// Every slug is prerendered from generateStaticParams, so a blocking render is fine (silences the dev
// "instant navigation" error badge on these routes).
export const instant = false;

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getCaseStudy(slug);
  if (!c) return {};
  return withOg({
    title: `${c.name} — case study`,
    description: `${c.tagline.replace(/[.\s]*$/, "")}. Case study by Ali Aziz, ${c.role}.`,
    alternates: { canonical: `/work/${c.slug}/` },
  }, "article");
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCaseStudy(slug);
  if (!c) notFound();

  const idx = caseStudies.indexOf(c);
  const next = caseStudies[(idx + 1) % caseStudies.length];

  const facts = [
    ["Role", c.role],
    ["Sector", c.sector.join(", ")],
    c.years ? ["Years", c.years] : null,
    c.funding ? ["Funding", c.funding] : null,
    ["Stack", c.stack.join(", ")],
  ].filter(Boolean) as [string, string][];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: `${c.name}: ${c.tagline}`,
        description: c.tagline,
        about: { "@type": "CreativeWork", name: c.name, genre: c.sector.join(", ") },
        author: { "@id": `${profile.site}/#person` },
        image: c.cover ? `${profile.site}${c.cover}` : `${profile.site}/work/${c.slug}/opengraph-image`,
        mainEntityOfPage: `${profile.site}/work/${c.slug}/`,
        keywords: [...c.sector, ...c.stack].join(", "),
      },
      breadcrumb([["Home", "/"], ["Work", "/work/"], [c.name, `/work/${c.slug}/`]]),
    ],
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      <Container className="pt-14">
        <Link href="/work/" className="-my-2 inline-block py-2 text-sm font-medium text-muted hover:text-ink">
          ← All work
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Eyebrow>Case study</Eyebrow>
          {c.built && <span className="rounded-[6px] bg-ink px-2 py-1 text-xs font-semibold text-white">Designed & built</span>}
        </div>
        <h1 className="mt-5 max-w-3xl text-4xl leading-tight font-bold tracking-tight sm:text-5xl">{c.name}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">{c.tagline}</p>

        <CaseCover study={c} priority className="mt-10 aspect-[16/8] rounded-[var(--radius)]" />

        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_300px]">
          <div className="space-y-12">
            {c.outcomes.length > 0 && (
              <section aria-label="Outcomes">
                <dl className="grid gap-4 sm:grid-cols-3">
                  {c.outcomes.map((o) => (
                    <div key={o.label} className="rounded-[var(--radius)] bg-brand-50 p-5">
                      <dt className="sr-only">{o.label}</dt>
                      <dd>
                        <span className="block text-3xl font-bold text-brand-700">{o.value}</span>
                        <span className="mt-1 block text-sm text-ink/80">{o.label}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {c.video && (
              <figure>
                <video src={c.video.src} poster={c.video.poster} autoPlay muted loop playsInline controls className="w-full rounded-[var(--radius)] border border-line" />
                <figcaption className="mt-2 text-sm text-muted">{c.video.caption}</figcaption>
              </figure>
            )}
            <Block title="Context">{c.context}</Block>
            <Block title="The problem">{c.problem}</Block>
            <section>
              <h2 className="text-2xl font-bold">What I did</h2>
              <ul className="mt-4 space-y-3">
                {c.approach.map((a) => (
                  <li key={a} className="flex gap-3 leading-relaxed text-text">
                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
                    {a}
                  </li>
                ))}
              </ul>
            </section>
            {c.journey && c.journey.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold">The journey</h2>
                <div className="mt-5 space-y-8">
                  {c.journey.map((j) => (
                    <figure key={j.src}>
                      <Image src={j.src} alt={j.caption} width={j.width} height={j.height} sizes="(min-width: 1024px) 760px, 100vw" className="w-full rounded-[var(--radius)] border border-line bg-white" />
                      <figcaption className="mt-2 text-sm leading-relaxed text-muted">{j.caption}</figcaption>
                    </figure>
                  ))}
                </div>
                <p className="mt-4 text-xs text-muted">Names, photos and client details are changed or blurred.</p>
              </section>
            )}
            {c.aiLayer && (
              <section className="rounded-[var(--radius)] border border-brand-200 bg-white p-6">
                <h2 className="text-lg font-bold text-brand-700">The AI layer</h2>
                <p className="mt-2 leading-relaxed text-text">{c.aiLayer}</p>
              </section>
            )}
          </div>

          <aside className="h-fit space-y-5 rounded-[var(--radius)] bg-surface p-6 lg:sticky lg:top-28">
            <dl className="space-y-4 text-sm">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-semibold text-ink">{k}</dt>
                  <dd className="mt-0.5 text-muted">{v}</dd>
                </div>
              ))}
            </dl>
            {c.links && c.links.length > 0 && (
              <ul className="space-y-1 border-t border-line pt-4 text-sm">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-semibold text-brand hover:underline">
                      {l.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-1.5 border-t border-line pt-4">
              {c.sector.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>
          </aside>
        </div>

        <section className="mt-20">
          <h2 className="text-sm font-semibold text-muted">Next case study</h2>
          <div className="mt-4 max-w-xl">
            <CaseCard study={next} />
          </div>
        </section>
      </Container>
      <CtaBand />
    </article>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-4 leading-relaxed text-text">{children}</p>
    </section>
  );
}
