import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { CONTENT_KEYS, content, editedKeys, REGISTRY } from "@/lib/content";

export const instant = false; // per-request (signed-in admin)

export const metadata = { title: "Pages & content" };
const GROUPS = ["Profile", "Work", "Writing", "Proof", "Site"] as const;

export default async function ContentIndex() {
  await requireAdmin();
  const edited = new Map(editedKeys().map((e) => [e.key, e.updated_at]));
  const c = content();
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Pages &amp; content</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">Every headline, paragraph, image and link on the site. Pick one, edit, then Save &amp; publish: the site updates right away, and every save can be undone from its History. Press ⌘K to search all of it.</p>
      {GROUPS.map((g) => (
        <section key={g} className="mt-8">
          <h2 className="text-xs font-bold tracking-[0.12em] text-muted uppercase">{g}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {CONTENT_KEYS.filter((k) => REGISTRY[k].group === g).map((k) => {
              const v = c[k] as unknown;
              const count = Array.isArray(v) ? `${v.length} items` : v && typeof v === "object" && REGISTRY[k].map ? `${Object.keys(v).length} entries` : "";
              return (
                <li key={k}>
                  <Link href={`/admin/content/${k}/`} className="block h-full rounded-xl border border-line bg-white p-4 transition-colors hover:border-ink/25">
                    <span className="flex items-center gap-2">
                      <span className="font-semibold text-ink">{REGISTRY[k].label}</span>
                      {count && <span className="text-xs text-muted">{count}</span>}
                      {edited.has(k) && <span className="ml-auto rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">Edited</span>}
                    </span>
                    <span className="mt-1 line-clamp-3 block text-sm text-muted">{REGISTRY[k].help}</span>
                    {REGISTRY[k].where && <span className="mt-2 block text-xs text-muted/80">{REGISTRY[k].where.startsWith("/") ? `aliaziz.design${REGISTRY[k].where}` : REGISTRY[k].where}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
