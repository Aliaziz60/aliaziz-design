import Link from "next/link";
import { CopyBlocks, PlatformCard } from "@/components/admin/footprints-board";
import { requireAdmin } from "@/lib/admin-auth";
import { footprintData, resolveField } from "@/lib/footprints";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "Footprints" };

export default async function FootprintsPage() {
  await requireAdmin();
  const d = footprintData();
  const count = (s: string) => d.platforms.filter((p) => p.status === s).length;
  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Footprints</h1>
          <p className="mt-1 text-sm text-muted">Your profiles outside this site and the exact copy each one should carry. Change the copy once here, then work down the list.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/content/footprints/" className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink">
            Edit copy & profiles
          </Link>
          <a href="/api/admin/footprints/" className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink">
            Export Markdown
          </a>
        </div>
      </div>
      <p className="mt-4 text-sm text-text">
        {d.platforms.length} profiles · <strong>{count("live")}</strong> live · {count("drafted")} copy ready · {count("recheck")} to re-check · {count("todo")} not started
      </p>

      <h2 className="mt-8 mb-3 text-lg font-semibold text-ink">Approved copy</h2>
      <CopyBlocks blocks={d.blocks} />

      <h2 className="mt-10 mb-3 text-lg font-semibold text-ink">Profiles</h2>
      <div className="space-y-3">
        {d.platforms.map((p) => (
          <PlatformCard
            key={p.key}
            initial={p}
            github={p.key === "github"}
            fields={p.fields.map((f) => {
              const r = resolveField(f, d.blocks);
              return { label: f.label, text: r.text, limit: r.limit, blockLabel: r.block?.label };
            })}
          />
        ))}
      </div>
      <p className="mt-8 text-xs text-muted">The rate shows on marketplaces only (Toptal, Clutch, Contra). It is never on this website, LinkedIn or in the AI&apos;s answers.</p>
    </div>
  );
}
