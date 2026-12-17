import Link from "next/link";
import { notFound } from "next/navigation";
import { DocEditor } from "@/components/admin/doc-editor";
import { blankOf, optionalOf, shapeOf } from "@/lib/shape";
import { requireAdmin } from "@/lib/admin-auth";
import { content, isContentKeyServer, REGISTRY } from "@/lib/content";

export const instant = false; // per-request (signed-in admin)

export default async function ContentItem({ params }: { params: Promise<{ key: string; item: string }> }) {
  await requireAdmin();
  const { key, item } = await params;
  if (!isContentKeyServer(key)) notFound();
  const list = content()[key] as unknown;
  if (!Array.isArray(list)) notFound();
  const meta = REGISTRY[key];
  const isNew = item === "new";
  const index = isNew ? -1 : Number(item);
  if (!isNew && !(Number.isInteger(index) && index >= 0 && index < list.length)) notFound();
  const shape = shapeOf(list);
  const value = (isNew ? blankOf(shape) : list[index]) as Record<string, unknown>;
  const title = isNew ? `New ${meta.label.replace(/s$/, "").toLowerCase()}` : String(value[meta.itemTitle ?? meta.itemKey ?? ""] ?? `Item ${index + 1}`);
  const slug = meta.itemKey === "slug" && !isNew ? String(value.slug) : "";
  const viewHref = slug ? (key === "caseStudies" ? `/work/${slug}/` : key === "posts" ? `/blog/${slug}/` : undefined) : undefined;
  return (
    <div className="max-w-4xl">
      <p className="text-sm text-muted"><Link href="/admin/content/" className="hover:text-ink">Pages &amp; content</Link> › <Link href={`/admin/content/${key}/`} className="hover:text-ink">{meta.label}</Link></p>
      <h1 className="mt-2 mb-4 text-2xl font-bold tracking-tight text-ink">{title}</h1>
      <DocEditor
        k={key}
        initial={value}
        template={shape}
        optional={optionalOf(list)}
        mode={{ type: "item", index, listHref: `/admin/content/${key}/` }}
        viewHref={viewHref}
      />
    </div>
  );
}
