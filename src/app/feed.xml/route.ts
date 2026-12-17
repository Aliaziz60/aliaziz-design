import { isoDate } from "@/lib/dates";
import { allPosts, profile } from "@/lib/site";

// RSS 2.0 feed of the blog.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const s = profile.site;
  const items = allPosts
    .map(
      (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${s}/blog/${p.slug}/</link>
      <guid isPermaLink="true">${s}/blog/${p.slug}/</guid>
      <pubDate>${new Date(isoDate(p.date) ?? p.date).toUTCString()}</pubDate>
      <description>${esc(p.excerpt ?? "")}</description>
      <category>${esc(p.category)}</category>
    </item>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(profile.name)}: Writing</title>
    <link>${s}/blog/</link>
    <atom:link href="${s}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${esc(`Notes on AI product design and design engineering by ${profile.name}.`)}</description>
    <language>en</language>
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
