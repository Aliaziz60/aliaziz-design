// Live versions of the content exports, for server code (pages, metadata, llms.txt, the AI).
// Same names as src/content/*, but each read goes to lib/content.ts, so admin edits show up after a save.
// Client components can't read the database: pass them what they need as props.
import { content } from "@/lib/content";
import type { CaseStudy } from "@/content/case-studies";
import type { ClientBrief } from "@/content/client-briefs";
import { withMeta } from "@/content/blog";

/** An object or list that always reflects the latest saved content. Read it at render time, not at module load. */
function live<T extends object>(get: () => T): T {
  const target = (Array.isArray(get()) ? [] : {}) as T;
  return new Proxy(target, {
    get(_, k) {
      const v = get() as Record<PropertyKey, unknown>;
      const r = Reflect.get(v, k);
      return typeof r === "function" ? (r as (...a: unknown[]) => unknown).bind(v) : r;
    },
    has: (_, k) => Reflect.has(get(), k),
    ownKeys: () => Reflect.ownKeys(get()),
    getOwnPropertyDescriptor(t, k) {
      const d = Reflect.getOwnPropertyDescriptor(get(), k);
      if (d && !Reflect.getOwnPropertyDescriptor(t, k)) d.configurable = true;
      return d;
    },
    getPrototypeOf: () => Reflect.getPrototypeOf(get()),
  });
}

export const profile = live(() => content().profile);
export const outcomes = live(() => content().outcomes);
export const caseStudies = live(() => content().caseStudies as CaseStudy[]);
export const posts = live(() => content().posts);
export const testimonials = live(() => content().testimonials);
export const services = live(() => content().services);
export const hireFaq = live(() => content().hireFaq);
export const process = live(() => content().process);
export const stack = live(() => content().stack);
export const domains = live(() => content().domains);
export const clientGroups = live(() => content().clientGroups);
export const featuredClients = live(() => content().featuredClients);
export const shipped = live(() => content().shipped);
export const brandWork = live(() => content().brandWork);
export const brandHighlights = live(() => content().brandHighlights);
export const nav = live(() => content().nav);
export const totals = live(() => content().totals);

export const featuredStudies = live(() =>
  content()
    .featuredOrder.map((slug) => (content().caseStudies as CaseStudy[]).find((c) => c.slug === slug && c.featured))
    .filter((c): c is CaseStudy => !!c),
);

export const getCaseStudy = (slug: string) => (content().caseStudies as CaseStudy[]).find((c) => c.slug === slug);

export function clientBrief(name: string): ClientBrief | undefined {
  const slug = content().clientStudyLinks[name];
  const c = slug && (content().caseStudies as CaseStudy[]).find((s) => s.slug === slug);
  if (c) {
    return {
      intro: `${c.tagline.replace(/\.$/, "")}. I was the ${c.role.split(" · ")[0]}. Here's what I did:`,
      points: c.approach.slice(0, 3),
      href: `/work/${c.slug}/`,
    };
  }
  return content().clientNotes[name];
}

export const sortedPosts = live(() => [...content().posts].sort((a, b) => b.date.localeCompare(a.date)));

export const allPosts = live(() => withMeta(content().posts));
export const getPost = (slug: string) => withMeta(content().posts).find((p) => p.slug === slug);

/** A plain copy of live content, for passing to client components as props. */
export const plain = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** The site-wide description (meta description, OpenGraph, Person JSON-LD). */
export const SITE_DESCRIPTION =
  "Ali Aziz is an AI-native product designer & design engineer who designs and ships AI, SaaS and B2B products to production.";
