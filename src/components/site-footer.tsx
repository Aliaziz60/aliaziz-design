import Link from "next/link";
import { Arrow, Container } from "./ui";
import { BackToTop, CopyEmail, FooterClock, FooterPrompt, FooterWordmark } from "./footer-live";
import { profile } from "@/lib/site";

const social = [
  ["LinkedIn", profile.socials.linkedin],
  ["GitHub", profile.socials.github],
  ["Toptal", profile.socials.toptal],
  ["Clutch", profile.socials.clutch],
  ["Dribbble", profile.socials.dribbble],
  ["Behance", profile.socials.behance],
  ["X", profile.socials.x],
  ["Instagram", profile.socials.instagram],
] as const;

const site = [
  ["/work/", "Work"],
  ["/about/", "About"],
  ["/blog/", "Writing"],
  ["/hire/", "Hire me"],
  ["/contact/", "Contact"],
] as const;

const head = "hidden text-xs font-semibold tracking-[0.12em] text-white/55 uppercase sm:block";

/**
 * Footer as a live desk: a prompt that hands off to the site's AI, one-click contact, Lahore's local time
 * next to the visitor's, compact links, and a giant wordmark that lights up in the AI gradient under the cursor.
 */
export function SiteFooter() {
  return (
    <footer className="keep-dark relative mt-16 overflow-hidden bg-ink text-white sm:mt-24">
      {/* Soft AI-gradient glow at the top edge */}
      <div aria-hidden className="ai-glow-line pointer-events-none absolute inset-x-0 top-0 h-px opacity-60" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[min(900px,90vw)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(124_92_255/0.22),rgb(34_211_238/0.08),transparent)] blur-2xl"
      />

      <Container className="relative pt-10 sm:pt-24">
        {/* Phones: just the two direct ways to reach me. The closing CTA band sits right above and the
            floating "Ask my AI" button is always on screen, so the full ask below is tablet-and-up only. */}
        <div className="sm:hidden">
          <p className="text-lg font-semibold tracking-tight text-white">Let&apos;s build something people trust.</p>
          <div className="mt-4 flex items-center gap-2.5">
            <CopyEmail email={profile.email} />
            <a
              href={profile.bookCall}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold whitespace-nowrap text-ink"
            >
              Book a call
              <Arrow />
            </a>
          </div>
        </div>

        {/* Tablet and up: the ask */}
        <div className="hidden grid-cols-[minmax(0,1fr)] gap-12 sm:grid lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/6 px-3 py-1 text-xs font-medium text-white/70 ring-1 ring-white/10">
              <span aria-hidden className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/60 motion-reduce:hidden" />
                <span className="relative size-2 rounded-full bg-emerald-400" />
              </span>
              Open to select roles &amp; projects
            </p>
            <h2 className="mt-5 max-w-xl text-4xl leading-[1.05] font-semibold tracking-tight text-white/60 sm:text-5xl lg:text-[3.5rem]">
              Got a product that needs to{" "}
              <span className="bg-[linear-gradient(90deg,#a594ff,#22d3ee,#f472b6)] bg-clip-text text-transparent">think</span>?
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/55">
              Tell my AI what you&apos;re building. It knows my work and can tell you how I&apos;d help. Or just email me.
            </p>
            <div className="mt-7 max-w-xl">
              <FooterPrompt />
            </div>
          </div>

          <div className="min-w-0 rounded-[20px] bg-white/[0.04] p-5 ring-1 ring-white/10 sm:p-7">
            <FooterClock />
            <p className="mt-5 text-sm leading-relaxed text-white/55">
              Remote from {profile.location}. I work across US, UK/EU &amp; GCC time zones.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <CopyEmail email={profile.email} />
              <a
                href={profile.bookCall}
                className="group inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold whitespace-nowrap text-ink transition-transform hover:scale-[1.02]"
              >
                Book a call
                <Arrow className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Links */}
        <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-5 sm:mt-16 sm:gap-8 sm:pt-8 lg:flex-row lg:items-end lg:justify-between">
          <nav aria-label="Site">
            <p className={head}>Site</p>
            <ul className="flex flex-wrap gap-x-5 text-[15px] sm:mt-4 sm:gap-x-6 sm:gap-y-2">
              {site.map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="relative inline-flex min-h-11 items-center text-white/75 transition-colors after:absolute after:inset-x-0 after:bottom-2 sm:min-h-0 sm:after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-[linear-gradient(90deg,#7c5cff,#22d3ee,#f472b6)] after:transition-transform after:duration-300 hover:text-white hover:after:scale-x-100"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:text-right">
            <p className={head}>Elsewhere</p>
            <ul className="flex flex-wrap gap-x-4 text-sm sm:mt-4 sm:gap-x-5 sm:gap-y-2 sm:text-[15px] lg:justify-end">
              {social.map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="group relative inline-flex min-h-11 min-w-6 items-center justify-center text-white/60 transition-colors hover:text-white sm:min-h-0"
                  >
                    {label}
                    <Arrow className="absolute top-1.5 -right-3 sm:-top-1.5 size-2.5 opacity-0 transition-[opacity,transform] group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.06] pt-5 text-xs sm:mt-8 sm:gap-3 sm:pt-6 text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {profile.name}
            <span className="hidden sm:inline">
              {" "}· Designed and built by me with Next.js, Node.js and Claude
            </span>
          </p>
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
            <p>{profile.values}</p>
            <a href="/privacy/" className="underline-offset-2 hover:text-white hover:underline">
              Privacy
            </a>
            <BackToTop />
          </div>
        </div>
      </Container>

      <div className="mt-6 sm:mt-10">
        <FooterWordmark />
      </div>
    </footer>
  );
}
