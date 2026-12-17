import { Caveat } from "next/font/google";
import { preload } from "react-dom";
import { ClientLogos } from "./logo-strip";
import { HeroGlyphs } from "./hero-glyphs";
import { PortraitNoise } from "./portrait-noise";
import { Container } from "./ui";
import { profile } from "@/lib/site";

const hand = Caveat({ subsets: ["latin"], weight: "500", display: "swap" });

/**
 * About first view: the "That's me." end state of the Option 2 hero, shown straight away.
 * Headline, portrait and client logos all fit one screen (portrait width is derived from the viewport height).
 */
export function AboutHero() {
  // The portrait is the largest thing on screen: start fetching it with the HTML, not after the CSS and JS load.
  preload("/portrait/portrait-noise.webp", { as: "image", fetchPriority: "high" });
  return (
    <section className="about-fold relative flex flex-col overflow-hidden">
      <HeroGlyphs className="glyphs-portrait" />
      <Container className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
        <h1 className="text-[2rem] leading-[1.1] font-medium tracking-[-0.02em] sm:text-[2.75rem] lg:text-[3.3rem]">
          <span className="block text-ink">That&apos;s me.</span>
          <span className="block !text-[#6f6f6a] dark:!text-[#8e8e89]">Here&apos;s my story.</span>
        </h1>
        <div className="about-portrait relative mx-auto mt-5">
          <PortraitNoise />
          <p className={`${hand.className} pointer-events-none absolute top-[30%] right-[92%] hidden w-max -rotate-6 text-right text-[1.65rem] leading-[1.05] text-[#2f5bea] md:block`}>
            {profile.name},
            <br />
            designer who ships code
            <svg viewBox="0 0 120 60" className="mt-1 ml-auto block w-[110px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 10c10 26 44 40 100 34" />
              <path d="M94 34l13 10-14 9" />
            </svg>
          </p>
          <span className="absolute top-[52%] left-[62%] z-20 inline-flex -rotate-6 items-center gap-1.5 rounded-xl border-2 border-ink bg-white px-3 py-1.5 text-sm font-bold whitespace-nowrap text-ink shadow-[0_3px_0_#0a0a0a] sm:top-[40%] sm:left-[84%] sm:text-base">
            Hi, I&apos;m Ali <span className="wave inline-block origin-[70%_70%]" aria-hidden="true">👋</span>
          </span>
        </div>
      </Container>
      <ClientLogos className="relative z-10 mt-auto pt-6" />
    </section>
  );
}
