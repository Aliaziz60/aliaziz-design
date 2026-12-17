import type { Metadata } from "next";
import { profile } from "@/lib/site";

type PageMeta = Metadata & { title: string; description: string; alternates: { canonical: string } };

/**
 * Page metadata with matching Open Graph / X cards. Without this, pages inherit the home page's og:title,
 * og:description and og:url, so a shared Hire or case-study link previews as the home page.
 * The og:image still comes from each route's opengraph-image file.
 */
export function withOg(meta: PageMeta, type: "website" | "article" = "website", og: Record<string, unknown> = {}): Metadata {
  const title = `${meta.title} · ${profile.name}`;
  return {
    ...meta,
    openGraph: {
      type,
      url: meta.alternates.canonical,
      title,
      description: meta.description,
      siteName: profile.name,
      locale: "en_GB",
      // Plain pages share the site card (public/og-default.png, a copy of the home opengraph-image); posts pass their cover and case studies keep their own opengraph-image file.
      ...(type === "website" ? { images: [{ url: "/og-default.png", width: 1200, height: 630, alt: `${profile.name} — ${profile.title}` }] } : {}),
      ...og,
    },
    twitter: { card: "summary_large_image", site: "@aliazizai", creator: "@aliazizai", title, description: meta.description },
  } as Metadata;
}
