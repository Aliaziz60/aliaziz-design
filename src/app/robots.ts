import type { MetadataRoute } from "next";
import { AI_BOTS } from "@/lib/ai-bots";
import { profile } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] },
      // Named so answer engines know they're welcome to read and cite the site.
      { userAgent: AI_BOTS, allow: "/", disallow: ["/api/", "/admin/"] },
    ],
    sitemap: `${profile.site}/sitemap.xml`,
    host: profile.site,
  };
}
