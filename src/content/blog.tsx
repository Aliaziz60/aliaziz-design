import posts from "./posts.json";

export type RawPost = (typeof posts)[number];
export type Post = RawPost & { minutes: number };

const words = (html: string) => html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

/** Sorted newest first, with reading time. Server pages pass the live posts from lib/site. */
export const withMeta = (list: readonly RawPost[]): Post[] =>
  list.map((p) => ({ ...p, category: p.category || "Design", minutes: Math.max(1, Math.round(words(p.html) / 230)) })).sort((a, b) => b.date.localeCompare(a.date));

export const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export function CategoryTag({ children }: { children: string }) {
  // Blue tag on the dark sidebar (was the old yellow)
  return <span className="inline-block rounded-[6px] bg-[#2f5bea]/20 px-2.5 py-1 text-sm font-medium text-[#9db2ff]">{children}</span>;
}
