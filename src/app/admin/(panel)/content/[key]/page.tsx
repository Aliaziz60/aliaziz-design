import Link from "next/link";
import { notFound } from "next/navigation";
import { DocEditor, HistoryPanel, ListActions } from "@/components/admin/doc-editor";
import { requireAdmin } from "@/lib/admin-auth";
import { content, isContentKeyServer, isEdited, REGISTRY, revisions } from "@/lib/content";

export const instant = false; // per-request (signed-in admin)

export default async function ContentDoc({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin();
  const { key } = await params;
  if (!isContentKeyServer(key)) notFound();
  const meta = REGISTRY[key];
  const value = content()[key] as unknown;
  const records = Array.isArray(value) && value.some((v) => v && typeof v === "object") && (meta.itemKey || meta.itemTitle);
  const viewBase = key === "caseStudies" ? "/work/" : key === "posts" ? "/blog/" : null;

  return (
    <div className="max-w-4xl">
      <Link href="/admin/content/" className="text-sm text-muted hover:text-ink">Pages &amp; content</Link>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">{meta.label}</h1>
      <p className="mt-1 mb-6 text-sm text-muted">{meta.help}</p>

      {records ? (
        <>
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-muted">{(value as unknown[]).length} items · the order here is the order on the site</span>
            <Link href={`/admin/content/${key}/new/`} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">+ Add new</Link>
          </div>
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
            {(value as Record<string, unknown>[]).map((it, i, all) => {
              const title = String(it[meta.itemTitle ?? meta.itemKey ?? ""] ?? `Item ${i + 1}`);
              const sub = meta.itemKey && meta.itemTitle ? String(it[meta.itemKey] ?? "") : "";
              return (
                <li key={i} className="flex items-center gap-3 px-4 py-3">
                  <Link href={`/admin/content/${key}/${i}/`} className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-ink hover:underline">{title || `Item ${i + 1}`}</span>
                    {sub && <span className="block truncate text-xs text-muted">{viewBase ? `${viewBase}${sub}/` : sub}</span>}
                  </Link>
                  <ListActions k={key} index={i} last={i === all.length - 1} />
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <DocEditor k={key} initial={value} map={!!meta.map} />
      )}

      <HistoryPanel k={key} edited={isEdited(key)} rows={revisions(key)} />
    </div>
  );
}
