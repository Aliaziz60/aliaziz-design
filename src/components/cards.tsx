import Image from "next/image";
import { BrandLogo } from "./brand-logo";
import Link from "next/link";
import type { CaseStudy } from "@/content/case-studies";
import { AiBrief } from "./ai-brief";
import { Arrow } from "./ui";

/** Short role for the card tag: the first part of the full role ("Lead Product Designer · concept → production" → "Lead Product Designer"). */
const roleTag = (study: CaseStudy) => study.roleTag ?? study.role.split(/\s·\s|\s\(/)[0];

// Mixed with the page background, so covers turn into dark tinted panels in dark mode.
/** True for near-black brand colours (e.g. Spheron), which vanish as an accent on dark surfaces. */
const isDarkHex = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 60;
};
const tint = (hex: string, pct: number) => `color-mix(in oklab, ${hex} ${pct}%, var(--bg))`;

/**
 * Case-study cover. Real screens when we have them; otherwise a branded panel built from the client's
 * accent colour and mark, so unfinished covers still look deliberate.
 */
export function CaseCover({ study, priority = false, className = "", logoOnly = false }: { study: CaseStudy; priority?: boolean; className?: string; logoOnly?: boolean }) {
  if (study.cover && !(logoOnly && study.logo)) {
    return (
      <div className={`relative overflow-hidden bg-surface ${className}`}>
        <Image
          src={study.cover}
          quality={90}
          alt={`${study.name} — product screens`}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: `linear-gradient(160deg, ${tint(study.accent, 38)} 0%, ${tint(study.accent, 16)} 45%, ${tint(study.accent, 4)} 100%)` }}
      aria-hidden="true"
    >
      {/* fine grid, fading out at the edges */}
      <div
        className="absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]"
        style={{
          backgroundImage: `linear-gradient(${tint(study.accent, 22)} 1px, transparent 1px), linear-gradient(90deg, ${tint(study.accent, 22)} 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />
      <div className="absolute -bottom-24 left-1/2 size-64 -translate-x-1/2 rounded-full blur-3xl" style={{ background: tint(study.accent, 35) }} />
      <div className={`relative flex items-center justify-center rounded-2xl border border-white bg-white/90 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.35)] backdrop-blur transition-[transform,opacity] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${logoOnly ? "max-sm:-mt-3 h-16 min-w-[160px] px-5 sm:h-20 sm:min-w-[190px] sm:px-7 group-hover:-translate-y-10 group-hover:scale-90 group-hover:opacity-0 group-data-[brief=on]:-translate-y-10 group-data-[brief=on]:scale-90 group-data-[brief=on]:opacity-0 sm:h-[88px]" : "h-24 min-w-[220px] px-8 group-hover:-translate-y-1 group-hover:scale-[1.03] sm:h-28"}`}>
        {study.logo ? (
          <BrandLogo src={study.logo} alt="" width={180} height={48} className={`${study.logoClass ?? "h-9"} w-auto max-w-[170px] object-contain`} />
        ) : (
          <span className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{study.name}</span>
        )}
      </div>
      {logoOnly && (
        // Touch / phones: the one control that opens the AI summary. 44px tall plus an invisible 8px halo.
        <span
          data-ai-toggle
          className="absolute right-3 bottom-3 z-10 hidden h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-[13px] font-semibold text-ink shadow-[0_6px_18px_-6px_rgb(0_0_0/0.35)] ring-1 ring-black/5 transition-opacity after:absolute after:-inset-2 after:content-[''] active:scale-[0.97] group-data-[brief=on]:pointer-events-none group-data-[brief=on]:opacity-0 max-sm:inline-flex [@media(hover:none)]:inline-flex"
        >
          <span aria-hidden="true" className="text-base leading-none" style={{ color: isDarkHex(study.accent) ? "#2f5bea" : study.accent }}>✦</span>
          AI summary
        </span>
      )}
      {logoOnly && (
        <AiBrief project={study.name} intro={`I was the ${roleTag(study)} on ${study.name}. Here's what I did:`} points={study.approach.slice(0, 3)} accent={study.accent} />
      )}
    </div>
  );
}

export function CaseCard({ study, priority, className = "" }: { study: CaseStudy; priority?: boolean; className?: string }) {
  const metrics = study.outcomes.slice(0, 3);
  return (
    <Link
      href={`/work/${study.slug}/`}
      className={`group flex flex-col overflow-hidden rounded-[16px] border border-line bg-white ${className} transition-[box-shadow,border-color,transform] duration-300 hover:-translate-y-1 hover:border-ink/15 hover:shadow-[0_24px_50px_-24px_rgb(0_0_0/0.3)]`}
    >
      <div className="relative">
        <CaseCover study={study} priority={priority} logoOnly className="aspect-[2/1] transition-[aspect-ratio] duration-300 max-sm:group-data-[brief=on]:aspect-square" />
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3 transition-opacity group-data-[brief=on]:pointer-events-none group-data-[brief=on]:opacity-0">
          <div className="flex flex-wrap gap-1.5 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-0 group-focus-visible:opacity-0">
            {study.built && <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white">Designed &amp; built</span>}
            {study.sector.slice(0, 2).map((s) => (
              <span key={s} className="rounded-full bg-white/85 px-2.5 py-1 text-xs font-medium text-ink/80 backdrop-blur">
                {s}
              </span>
            ))}
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-ink shadow-sm transition-colors duration-300 group-hover:bg-ink group-hover:text-white">
            <Arrow className="transition-transform duration-300 group-hover:rotate-45" />
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-5 pt-5 pb-5 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="truncate text-lg font-semibold tracking-tight sm:text-xl">{study.name}</h3>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink/75">
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3 text-ink/50" fill="currentColor"><path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 1.5c-2.7 0-5 1.4-5 3.2V14h10v-1.3c0-1.8-2.3-3.2-5-3.2Z" /></svg>
            {roleTag(study)}
          </span>
        </div>
        <p className="mt-1 line-clamp-1 text-sm text-muted">
          {study.tagline}
          {study.years && <span className="text-ink/65"> · {study.years}</span>}
        </p>
        {metrics.length > 0 && (
          <dl className="mt-auto grid grid-cols-3 gap-2 pt-4 sm:gap-3">
            {metrics.map((m) => (
              <div key={m.label} className="rounded-xl bg-surface px-2.5 py-2.5 sm:px-3">
                <dt className="sr-only">{m.label}</dt>
                <dd className="text-lg leading-none font-semibold tracking-tight text-ink">{m.value}</dd>
                <dd className="mt-1.5 line-clamp-3 text-xs leading-snug text-muted sm:line-clamp-2">{m.label}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Link>
  );
}

export function OutcomeCard({ value, label, detail, client, logo, logoClass, appIcon }: { value: string; label: string; detail: string; client: string; logo?: string; logoClass?: string; appIcon?: string }) {
  // Desktop matches the live site (410×211). Phones: a compact stat tile (number, label, small logo); detail hidden.
  return (
    <div className="group/card flex flex-col sm:h-[211px] overflow-hidden rounded-[12px] border border-line bg-white text-left transition-colors duration-300 hover:border-ink/25">
      <div className="flex-1 px-4 pt-4 pb-3 sm:px-6 sm:pt-[22px] sm:pb-0">
        <p className="text-[26px] leading-none font-semibold tracking-tight text-ink sm:text-[36px]">{value}</p>
        <p className="mt-1.5 text-[13px] leading-snug font-semibold text-text sm:mt-2.5 sm:text-base sm:font-bold">{label}</p>
        <p className="mt-1.5 line-clamp-2 hidden text-sm leading-[1.35] font-medium text-text/90 sm:block">{detail}</p>
      </div>
      <div className="flex h-11 shrink-0 items-center gap-3 border-t border-line px-4 sm:h-[55px] sm:px-6">
        {appIcon && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={appIcon} alt={`${client} app icon`} width={32} height={32} className="size-7 shrink-0 rounded-[8px] shadow-[0_1px_3px_rgb(0_0_0/0.15)] ring-1 ring-black/5 sm:size-8" />
        )}
        {logo ? (
          <BrandLogo src={logo} alt={client} width={120} height={24} className={`${logoClass ?? "h-[22px]"} max-h-[20px] w-auto max-w-full object-contain object-left sm:max-h-none`} />
        ) : (
          <span className="text-[15px] font-semibold text-ink/80">{client}</span>
        )}
      </div>
    </div>
  );
}
