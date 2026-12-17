// One-off migration: pull posts from the old WordPress REST API, download their
// images locally, and write src/content/posts.json. Run: node scripts/import-wp-posts.mjs
import fs from "node:fs/promises";
import path from "node:path";

const SRC = "https://aliaziz.design/wp-json/wp/v2/posts?per_page=50&_embed=wp:featuredmedia&_fields=slug,title,date,modified,excerpt,content,_links,_embedded";
const OUT_JSON = "src/content/posts.json";
const IMG_DIR = "public/blog";

const decode = (s) =>
  s
    .replace(/&#8217;/g, "’")
    .replace(/&#8216;/g, "‘")
    .replace(/&#8220;/g, "“")
    .replace(/&#8221;/g, "”")
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&#038;|&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8230;/g, "…");

const stripTags = (s) => decode(s.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

async function download(url, slug) {
  const clean = url.split("?")[0];
  const name = `${slug}-${path.basename(clean)}`;
  const dest = path.join(IMG_DIR, name);
  try {
    await fs.access(dest);
  } catch {
    const res = await fetch(clean);
    if (!res.ok) throw new Error(`Image ${clean} -> ${res.status}`);
    await fs.writeFile(dest, Buffer.from(await res.arrayBuffer()));
  }
  return `/blog/${name}`;
}

function cleanHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\s(srcset|sizes|class|style|id|decoding|loading|fetchpriority|data-[\w-]+)="[^"]*"/gi, "")
    .replace(/calendly\.com\/aliaziz\/ali_aziz\?[^"]*/g, "calendly.com/aliaziz/ali_aziz")
    .replace(/https?:\/\/aliaziz\.design\/about-ali\/?/g, "/about/")
    .replace(/https?:\/\/aliaziz\.design\/contact-me\/?/g, "/contact/")
    .replace(/https?:\/\/aliaziz\.design\/blog\//g, "/blog/")
    .replace(/<p>\s*<\/p>/g, "");
}

await fs.mkdir(IMG_DIR, { recursive: true });
const res = await fetch(SRC);
if (!res.ok) throw new Error(`WP API ${res.status}`);
const posts = await res.json();

const out = [];
for (const p of posts) {
  let html = p.content.rendered;
  const imgs = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  for (const src of new Set(imgs)) {
    if (!src.includes("aliaziz.design/wp-content")) continue;
    html = html.split(src).join(await download(src, p.slug));
  }
  const media = p._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  const cover = media ? await download(media, p.slug) : null;
  out.push({
    slug: p.slug,
    title: decode(p.title.rendered),
    date: p.date,
    modified: p.modified,
    excerpt: stripTags(p.excerpt.rendered).replace(/\s*\[…\]$/, "…"),
    cover,
    html: cleanHtml(html),
  });
}

await fs.writeFile(OUT_JSON, JSON.stringify(out, null, 2));
console.log(`Imported ${out.length} posts:`, out.map((p) => p.slug).join(", "));
