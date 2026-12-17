// Small JSON-LD helpers shared by pages.
import { profile } from "@/lib/site";

export const breadcrumb = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${profile.site}${path}` })),
});

export const ldJson = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
