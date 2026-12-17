import type { CopyBlock, FootprintField, Footprints, Platform } from "@/content/footprints";
import { content } from "@/lib/content";

export const footprintData = () => content().footprints as Footprints;

/** The text a field should carry, and the limit it must fit. */
export function resolveField(f: FootprintField, blocks: CopyBlock[]): { text: string; limit?: number; block?: CopyBlock } {
  const block = f.block ? blocks.find((b) => b.key === f.block) : undefined;
  return { text: block?.text ?? f.text ?? "", limit: block?.limit, block };
}

export const STATUS_LABEL = { todo: "Not started", drafted: "Copy ready", live: "Live", recheck: "Re-check" } as const;

export type Drift = { field: string; expected: string; actual: string; ok: boolean };

const norm = (s: string) => s.replace(/\s+/g, " ").replace(/\/+$/, "").trim().toLowerCase();

/** GitHub is the one profile with an open API: compare its live bio, website and location to the approved copy. */
export async function checkGitHub(p: Platform, blocks: CopyBlock[]): Promise<{ ok: boolean; drift: Drift[]; error?: string }> {
  const user = p.url.replace(/\/+$/, "").split("/").pop();
  try {
    const r = await fetch(`https://api.github.com/users/${user}`, { headers: { "User-Agent": "aliaziz.design-admin", Accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(10000), cache: "no-store" });
    if (!r.ok) return { ok: false, drift: [], error: `GitHub answered ${r.status}` };
    const g = (await r.json()) as { bio?: string | null; blog?: string | null; location?: string | null };
    const live: Record<string, string> = { Bio: g.bio ?? "", Website: g.blog ?? "", Location: g.location ?? "" };
    const drift = p.fields
      .filter((f) => f.label in live)
      .map((f) => {
        const expected = resolveField(f, blocks).text;
        const actual = live[f.label];
        return { field: f.label, expected, actual, ok: norm(expected) === norm(actual) };
      });
    return { ok: drift.every((d) => d.ok), drift };
  } catch (e) {
    return { ok: false, drift: [], error: e instanceof Error ? e.message : "Couldn't reach GitHub" };
  }
}

/** Markdown copy of the footprint source of truth (for profile-source-of-truth.md). */
export function footprintMarkdown(d: Footprints): string {
  const out: string[] = ["# Footprints: approved copy and profile tracker", "", `Exported from Admin → Footprints on ${new Date().toISOString().slice(0, 10)}.`, "", "## Approved copy blocks", ""];
  for (const b of d.blocks) out.push(`**${b.label}** (${b.usedOn}; max ${b.limit} chars, now ${b.text.length}):`, "", ...b.text.split("\n").map((l) => `> ${l}`), "");
  out.push("## Platforms", "", "| Platform | URL | Status | Last checked | Owner |", "|---|---|---|---|---|");
  for (const p of d.platforms) out.push(`| ${p.name} | ${p.url} | ${STATUS_LABEL[p.status]} | ${p.lastChecked || "—"} | ${p.owner} |`);
  out.push("");
  for (const p of d.platforms) {
    out.push(`### ${p.name}`, "");
    for (const f of p.fields) {
      const r = resolveField(f, d.blocks);
      out.push(`- **${f.label}:** ${f.block ? `_${r.block?.label ?? f.block}_` : r.text}`);
    }
    for (const t of p.todos) out.push(`- [${p.done.includes(t) ? "x" : " "}] ${t}`);
    if (p.notes) out.push(`- Note: ${p.notes}`);
    out.push("");
  }
  return out.join("\n");
}
