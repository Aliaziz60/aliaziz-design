import { BrandLogo } from "./brand-logo";

// Client logos: colour versions in /legacy/color come from each company's own website or from Ali's Figma
// project files (PopStroke, Heard, Ethizo, Two Owls, Beelingo; Dec 2026). Collected on the "Logo assets" page of the
// "Ali Aziz | Website Re-Design" Figma file. The rest are from the previous aliaziz.design.
// [file, name, width, height, tailwind height class] — wide wordmarks get a shorter height so they read at the same weight.
const LOGOS = [
  ["color/emaar.svg", "Emaar", 193, 38, "h-[23px]"],
  ["Logo-03.svg", "The Dubai Mall", 90, 36, "h-10"],
  ["color/maf.webp", "Majid Al Futtaim", 452, 92, "h-[35px]"],
  ["color/qi.webp", "Qi Card", 235, 80, "h-10"],
  ["color/propchain.svg", "Propchain", 126, 18, "h-[23px]"],
  ["color/popstroke.webp", "PopStroke", 1473, 692, "h-[45px]"],
  ["color/revelai.webp", "RevelAi Health", 1500, 469, "h-[45px]"],
  ["Spheron-001.svg", "Spheron", 90, 36, "h-10"],
  ["color/betts.svg", "Betts", 125, 40, "h-10"],
  ["color/xiq.svg", "xiQ", 55, 29, "h-[35px]"],
  ["color/woods.webp", "The Woods", 1426, 1383, "h-12"],
  ["color/ethizo.svg", "Ethizo", 216, 60, "h-[28px]"],
  ["color/heard.svg", "Heard", 820, 302, "h-[35px]"],
  ["color/letribe.svg", "LeTribe", 134, 32, "h-[26px]"],
  ["color/twoowls.svg", "Two Owls", 269, 65, "h-[30px]"],
  ["color/beelingo.svg", "Beelingo.AI", 944, 393, "h-11"],
] as const;

/** Scrolling row of client logos in their own colours (faded edges). Swap a file in /legacy for a colour version and it shows as-is. */
export function LogoStrip({ className = "" }: { className?: string }) {
  return (
    <div className={`marquee-wrap overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] ${className}`}>
      <ul className="marquee flex w-max items-center gap-14">
        {[...LOGOS, ...LOGOS].map(([file, name, w, h, cls], i) => (
          <li key={i} aria-hidden={i >= LOGOS.length} className="flex h-12 shrink-0 items-center">
            <BrandLogo src={`/legacy/${file}`} alt={i < LOGOS.length ? name : ""} width={w} height={h} className={`${cls} w-auto`} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "Trusted by teams at" label + logo strip. */
export function ClientLogos({ className = "" }: { className?: string }) {
  return (
    <div className={className} aria-label="Clients">
      <p className="mb-4 text-center text-sm font-medium text-muted">Trusted by teams at</p>
      <LogoStrip className="mx-auto max-w-6xl" />
    </div>
  );
}
