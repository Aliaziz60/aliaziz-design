// Every piece of site content the admin can edit. The code files under src/content/ are the defaults;
// an edit saved in /admin is stored in SQLite and wins over the default (see lib/content.ts).
import { brandHighlights, brandTotal, brandWork, caseStudies, deckTotal, FEATURED_ORDER, shipped } from "@/content/case-studies";
import { NOTES, STUDY_FOR } from "@/content/client-briefs";
import { footprints } from "@/content/footprints";
import posts from "@/content/posts.json";
import { clientGroups, domains, featuredClients, hireFaq, nav, outcomes, process, profile, services, stack, testimonials } from "@/content/profile";

/** The default value of every editable document. */
export const DEFAULTS = {
  profile,
  outcomes,
  caseStudies,
  featuredOrder: FEATURED_ORDER,
  posts,
  testimonials,
  services,
  hireFaq,
  process,
  stack,
  domains,
  clientGroups,
  featuredClients,
  clientNotes: NOTES,
  clientStudyLinks: STUDY_FOR,
  shipped,
  brandWork,
  brandHighlights,
  totals: { deckTotal, brandTotal },
  nav,
  footprints,
};

export type Content = { -readonly [K in keyof typeof DEFAULTS]: (typeof DEFAULTS)[K] };
export type ContentKey = keyof Content;

type Meta = {
  label: string;
  group: "Profile" | "Work" | "Writing" | "Proof" | "Site";
  /** Where it shows on the site (for the editor cards). */
  where?: string;
  help: string;
  /** For lists of records: the field that names an item (used in titles and to keep code defaults in step). */
  itemKey?: string;
  /** For lists of records: the field shown as each item's title in the editor. */
  itemTitle?: string;
  /** A name → value table (entries can be added and renamed). */
  map?: boolean;
};

export const REGISTRY: Record<ContentKey, Meta> = {
  profile: { label: "Profile & contact", group: "Profile", where: "Every page", help: "Name, title, one-liner, rate, email, booking link, credentials, education and social links. Used on every page, in search results and by the AI." },
  outcomes: { label: "Outcome cards", group: "Proof", where: "/", help: "The headline results on the home page. Only use numbers tied to a date or milestone.", itemTitle: "client" },
  caseStudies: { label: "Case studies", group: "Work", where: "/work/", help: "Each case study page under /work/. The slug is the page address and should not change once live.", itemKey: "slug", itemTitle: "name" },
  featuredOrder: { label: "Home page work order", group: "Work", where: "/", help: "Case-study slugs shown in “Selected work” on the home page, in this order." },
  posts: { label: "Blog posts", group: "Writing", where: "/blog/", help: "Articles under /blog/. The slug is the page address.", itemKey: "slug", itemTitle: "title" },
  testimonials: { label: "Testimonials", group: "Proof", where: "/ · /hire/", help: "Short quotes from verified Clutch reviews and LinkedIn recommendations.", itemTitle: "name" },
  services: { label: "Services", group: "Profile", where: "/hire/", help: "The ways to work with you, shown on Hire me.", itemTitle: "name" },
  hireFaq: { label: "Hire me FAQ", group: "Profile", where: "/hire/", help: "Questions and answers on Hire me. Also sent to Google and AI assistants as FAQ data, so only write what is true.", itemTitle: "q" },
  process: { label: "Process steps", group: "Profile", where: "/", help: "How you work, step by step (the home page process section).", itemTitle: "step" },
  stack: { label: "Skills & tools", group: "Profile", where: "/about/", help: "Design, build and AI skills." },
  domains: { label: "Industries", group: "Profile", where: "/about/ · /work/", help: "Industries you have worked in." },
  clientGroups: { label: "Clients by industry", group: "Proof", where: "/work/", help: "Client names grouped by industry (the client index on /work/).", itemTitle: "group" },
  featuredClients: { label: "Logo strip clients", group: "Proof", where: "/", help: "Clients shown in the logo strip." },
  clientNotes: { label: "Client summaries", group: "Proof", where: "/work/", help: "Short summaries for clients without a case study (shown in the client index and used by the AI).", map: true },
  clientStudyLinks: { label: "Client → case study links", group: "Proof", where: "/work/", help: "Which case study a client name opens (client name → case-study slug).", map: true },
  shipped: { label: "Products I built", group: "Work", where: "/work/", help: "Other products you designed and built.", itemTitle: "name" },
  brandWork: { label: "Pitch decks & brand work", group: "Work", where: "/work/", help: "Cover images of decks and brand systems.", itemTitle: "name" },
  brandHighlights: { label: "Brand highlights", group: "Work", where: "/work/", help: "Brand names called out next to the totals." },
  totals: { label: "Deck & brand totals", group: "Work", where: "/work/", help: "Lifetime totals shown on the work page." },
  footprints: { label: "Footprints (off-site profiles)", group: "Profile", where: "LinkedIn, Toptal, Clutch, GitHub… (not on this site)", help: "Approved copy blocks and every off-site profile. Manage status and copy in Admin → Footprints.", itemTitle: "name" },
  nav: { label: "Main menu", group: "Site", where: "Every page", help: "Links in the top navigation.", itemTitle: "label" },
};

export const CONTENT_KEYS = Object.keys(REGISTRY) as ContentKey[];
