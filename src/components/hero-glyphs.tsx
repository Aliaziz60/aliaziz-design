import { JetBrains_Mono } from "next/font/google";
import { getStats } from "./stats-data";

const mono = JetBrains_Mono({ subsets: ["latin"], weight: "500", display: "swap" });

/**
 * Ambient hero background: design / AI / code tokens fly out from behind the photo stack.
 * Each starts small and blurred at the centre, sharpens, drifts outward with a slight turn and fades.
 * A radial mask keeps the centre (the photos and headline) clear, so tokens only show once they're
 * out in the margins. Bigger tokens are darker, which reads as depth.
 * Pure CSS (`.glyphs` in globals.css); seeded random so server and client render identically.
 */
const TOKENS = [
  "200 OK", "8px", "p95", "Aa", "</>", "git push", "=>", "⌘K", "auto layout", "{ }", "A/B",
  "eval()", "LLM", "RAG", "MCP", "agent", "prompt", "#0a0a0a", "−30% drop-off", "3x", ".tsx",
  "✦", "useState", "tokens", "a11y", "Figma", "npm run ship",
];

// The headline numbers fly out too ("$10M+ raised", "35+ clients"…), always in the largest, darkest tier.
const STAT_TOKENS = getStats().map((s) => `${s.value} ${s.unit}`);
// Spread them evenly through the list so they leave on different sides.
const ALL = [...TOKENS];
STAT_TOKENS.forEach((t, k) => ALL.splice(Math.round(((k + 0.5) / STAT_TOKENS.length) * ALL.length) + k, 0, t));

// Size tiers: [font-size, colour]. Larger = darker = "closer".
const TIERS = [
  [13, "#d6d6d1"],
  [15, "#c6c6c0"],
  [18, "#b4b4ae"],
] as const;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seeded(7);
const GLYPHS = ALL.map((t, i) => {
  // Even spread of directions with jitter, so tokens leave on every side.
  const angle = (i / ALL.length) * Math.PI * 2 + (rand() - 0.5) * 0.7;
  const reach = 0.45 + rand() * 0.55;
  const roll = rand();
  const [fs, gc] = STAT_TOKENS.includes(t) ? TIERS[2] : roll < 0.5 ? TIERS[0] : roll < 0.8 ? TIERS[1] : TIERS[2];
  return {
    t,
    x: `${(Math.cos(angle) * reach * 57).toFixed(1)}vw`,
    y: `${(Math.sin(angle) * reach * 36).toFixed(1)}vh`,
    r: `${((rand() - 0.5) * 20).toFixed(1)}deg`,
    dur: `${(11 + rand() * 4).toFixed(1)}s`,
    delay: `${(i * 0.16).toFixed(2)}s`,
    fs: `${fs}px`,
    gc,
  };
});

/** `className` can move the origin, e.g. `[--gy:40%]` to start from a portrait instead of the photo stack. */
export function HeroGlyphs({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`glyphs ${mono.className} ${className}`}>
      {GLYPHS.map((g) => (
        <span
          key={g.t}
          style={
            {
              "--x": g.x,
              "--y": g.y,
              "--r": g.r,
              "--t": g.dur,
              "--d": g.delay,
              "--fs": g.fs,
              "--gc": g.gc,
            } as React.CSSProperties
          }
        >
          {g.t}
        </span>
      ))}
    </div>
  );
}
