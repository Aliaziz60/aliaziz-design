import type { Metadata } from "next";
import { withOg } from "@/lib/meta";
import { ContactForm } from "@/components/contact-form";
import { HireActions, HireStickyBar } from "@/components/hire-actions";
import { Container, Eyebrow, SectionHeading } from "@/components/ui";
import { hireFaq, plain, profile, services } from "@/lib/site";
import { ldJson } from "@/lib/schema";

export const metadata: Metadata = withOg({
  title: "Hire an AI-Native Product Designer & Design Engineer",
  description: "Open to senior and lead product design roles, design engineering and select projects. Toptal Top 3%. Designs and ships AI products. US, EU and GCC hours.",
  alternates: { canonical: "/hire/" },
});

const fit = [
  ["Senior / Lead Product Designer", "Complex B2B workflows in AI, health, fintech and ops tools"],
  ["AI Product Designer", "Where design owns trust, failure states and evals, not just screens"],
  ["Design Engineer", "Figma to production React / Next.js, working inside your codebase"],
  ["Founding or first designer", "AI or B2B SaaS startups going from 0 → 1 → scale"],
];

const facts: [string, string][] = [
  ["Engagement", profile.engagement.join(" · ")],
  ["Time zones", "4+ hours of US Eastern overlap daily · UK/EU and GCC too"],
  ["Based in", `${profile.location} · fully remote`],
  ["Rates", profile.rate],
  ["Can start", "Usually within 2–4 weeks"],
  ["Reply time", "Within one working day"],
];

function Facts({ className = "" }: { className?: string }) {
  return (
    <dl className={`divide-y divide-line border-y border-line ${className}`}>
      {facts.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 py-3 text-[15px]">
          <dt className="text-muted">{k}</dt>
          <dd className="font-medium text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function HirePage() {
  return (
    <>
      {/* First view: who I am for you + every way to reach me */}
      <Container className="pt-12 sm:pt-16">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
          <div>
            <Eyebrow>Hire me</Eyebrow>
            <h1 className="mt-5 text-[2.1rem] leading-[1.08] font-semibold tracking-[-0.025em] text-balance sm:text-5xl">Hiring a senior designer who ships?</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              I lead product design for AI and B2B SaaS, and I write the front-end myself. Open to senior and lead roles, design engineering and a few select projects.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-ink">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              Open to select roles &amp; projects
            </p>
            <p className="mt-4">
              <a href="/ali-aziz-resume.pdf" download className="text-sm font-medium text-ink underline underline-offset-4">
                Download résumé (PDF, 1 page)
              </a>
            </p>
            <Facts className="mt-8 hidden lg:block" />
          </div>
          <div>
            <div id="hire-contact">
              <HireActions profile={plain({ email: profile.email, bookCall: profile.bookCall, socials: profile.socials })} />
            </div>
            <Facts className="mt-8 lg:hidden" />
          </div>
        </div>
      </Container>

      <HireStickyBar watch="hire-contact" profile={plain({ email: profile.email, bookCall: profile.bookCall, socials: profile.socials })} />

      {/* Role fit */}
      <section className="mt-24">
        <Container>
          <SectionHeading eyebrow="Role fit" title="Where I add the most value" lead="If your role looks like one of these, we should talk." />
          <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            {fit.map(([role, why]) => (
              <li key={role} className="rounded-[20px] border border-line bg-white p-6">
                <p className="text-lg font-semibold tracking-tight text-ink">{role}</p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{why}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Projects: what used to be the Services page */}
      <section id="projects" className="mt-24 scroll-mt-28">
        <Container>
          <SectionHeading eyebrow="Projects" title="Not hiring full-time? Work with me on a project" lead="For founders and product teams who need senior design, and code, without a long hiring cycle." />
          <ul className="mt-10 divide-y divide-line rounded-[20px] border border-line bg-white">
            {services.map((s) => (
              <li key={s.name} className="grid gap-1 px-6 py-5 sm:grid-cols-[220px_minmax(0,1fr)_130px] sm:items-baseline sm:gap-6">
                <p className="font-semibold text-ink">{s.name}</p>
                <p className="text-[15px] leading-relaxed text-muted">{s.body}</p>
                <p className="text-sm font-medium text-ink/70 sm:text-right">{s.time}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* FAQ (also FAQPage structured data) */}
      <section id="faq" className="mt-24 scroll-mt-28">
        <Container>
          <SectionHeading eyebrow="FAQ" title="Questions people usually ask" lead="Straight answers on roles, rates, time zones and how I work." />
          <div className="mt-10 divide-y divide-line rounded-[20px] border border-line bg-white">
            {hireFaq.map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="text-xl leading-none text-muted transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: ldJson({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: hireFaq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            }),
          }}
        />
      </section>

      {/* Quick note */}
      <section id="message" className="mt-24 scroll-mt-28">
        <Container>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 rounded-[24px] bg-surface p-6 sm:p-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <h2 className="text-3xl leading-tight font-semibold tracking-tight">Prefer to write?</h2>
              <p className="mt-3 text-base leading-relaxed text-muted">Share the role or the product in a few lines. A job link is enough. I&apos;ll reply within one working day.</p>
            </div>
            <ContactForm defaultType="fulltime" />
          </div>
        </Container>
      </section>
    </>
  );
}
