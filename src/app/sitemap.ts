import type { MetadataRoute } from "next";
import { lastContentEdit } from "@/lib/content";
import { isoDate, latest } from "@/lib/dates";
import { caseStudies, posts, profile } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = profile.site;
  const newestPost = latest(...posts.map((p) => p.modified || p.date));
  // Pages built from code + admin content change when a release ships or content is edited.
  const site = latest(process.env.BUILD_TIME, lastContentEdit());
  const pages: [string, string | undefined, number][] = [
    ["/", latest(site, newestPost), 1],
    ["/work/", site, 0.9],
    ["/hire/", site, 0.9],
    ["/about/", site, 0.8],
    ["/blog/", newestPost, 0.7],
    ["/contact/", site, 0.6],
    ["/book/", site, 0.6],
    ["/privacy/", site, 0.2],
  ];
  return [
    ...pages.map(([p, lastModified, priority]) => ({
      url: `${base}${p}`,
      lastModified,
      priority,
      // Ali's real portrait, so image search ties the right photo to his name
      ...(p === "/" || p === "/about/" ? { images: [`${base}/og/portrait.png`] } : {}),
    })),
    ...caseStudies.map((c) => ({ url: `${base}/work/${c.slug}/`, lastModified: site, priority: 0.8 })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}/`, lastModified: isoDate(p.modified || p.date), priority: 0.6 })),
  ];
}
