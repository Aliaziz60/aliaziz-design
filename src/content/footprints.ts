/**
 * Every off-site profile and the exact copy each one should carry. This is the source of truth for
 * footprints (it replaces §2–§4 of profile-source-of-truth.md; Admin → Footprints exports it as Markdown).
 *
 * Rules: only claims that are true and dated; no years-of-experience counts; the rate is shown on
 * marketplaces only (Toptal, Clutch, Contra), never on the website, LinkedIn or by the AI.
 */

export type FootprintStatus = "todo" | "drafted" | "live" | "recheck";
export type CopyBlock = { key: string; label: string; limit: number; usedOn: string; text: string };
export type FootprintField = { label: string; block?: string; text?: string };
export type Platform = {
  key: string;
  name: string;
  url: string;
  owner: string;
  status: FootprintStatus;
  fields: FootprintField[];
  todos: string[];
  /** Todos already done (their text). */
  done: string[];
  notes: string;
  lastChecked: string;
};
export type Footprints = { blocks: CopyBlock[]; platforms: Platform[] };

export const footprints: Footprints = {
  /** Approved copy, reused across platforms. `limit` is the tightest place it is used. */
  blocks: [
    {
      key: "headlineLong",
      label: "Headline, long",
      limit: 220,
      usedOn: "LinkedIn headline",
      text: "AI-Native Product Designer & Design Engineer | I design and ship AI products to production | Agentic AI · B2B SaaS · HealthTech · Fintech | Toptal Top 3% | Remote: US, EU & GCC hours",
    },
    {
      key: "headlineShort",
      label: "Headline, short",
      limit: 60,
      usedOn: "Toptal title, Clutch, Contra, Dribbble, Behance, Calendly",
      text: "AI-Native Product Designer & Design Engineer",
    },
    {
      key: "bioMicro",
      label: "Bio, micro",
      limit: 150,
      usedOn: "Instagram (150), X (160), GitHub (160), Dribbble",
      text: "AI-Native Product Designer & Design Engineer. I design and ship AI products to production. Founder @Dot2Shape. Toptal Top 3%.",
    },
    {
      key: "bioShort",
      label: "Bio, short",
      limit: 1000,
      usedOn: "Toptal summary, Clutch, Contra, Behance",
      text: "I'm an AI-native product designer and design engineer. I take AI, SaaS and complex B2B products from idea to production, designing in Figma and shipping with Claude Code, Next.js, Flutter and Supabase. I've led design for Spheron Network (44,000+ nodes at its 2025 token launch), Propchain, RevelAi Health, Betts Recruiting and Beelingo.AI, an AI school OS I co-founded. Products I designed have raised $10M+ from VCs including Protocol Labs and Ulu Ventures. I also founded Dot2Shape, a forward-deployed product design and engineering studio. I work remotely across US, EU and GCC time zones and am open to full-time, contract and client work.",
    },
    {
      key: "bioLong",
      label: "Bio, long",
      limit: 2600,
      usedOn: "LinkedIn About",
      text: `I design and ship AI products to production.

I work on the hard part of products: turning complex workflows into something people trust and use. I don't stop at Figma. I write and own the production code with Claude Code, Cursor, TypeScript/Next.js, Flutter and Supabase, so ideas reach real users in weeks, not quarters.

What I'm known for
• 0→1 AI products: agentic and conversational UX, explainable AI, human-in-the-loop design
• Complex B2B SaaS: multi-tenant platforms, dashboards, design systems (180+ components)
• Regulated domains: HealthTech, EdTech (FERPA/COPPA), Fintech/Web3, Maritime compliance

Recent work
• Beelingo.AI: co-founder, AI school OS piloted at 3 schools in 3 countries (3,000+ students in the first month)
• Propchain: KYC drop-off down ~30%; PropAI assistant reached 60%+ adoption
• RevelAi Health: conversational AI for orthopedic care teams ($3.1M seed)
• Spheron Network: GPU compute marketplace, 44,000+ nodes at its Jul 2025 token launch ($7M+ raised)
• Qi Card: AI knowledge base for 2,600+ internal users
• Betts Recruiting: designed Betts Connect and Connect AI from scratch, now used by hiring teams at OpenAI, Asana, Zendesk and Cisco

Trusted by The Dubai Mall (Emaar), Majid Al Futtaim, Address Hotels, King Saud University, Qi Card, TGR (Tiger Woods Ventures), PopStroke, Spheron, Propchain and RevelAi Health.

I'm Toptal Top 3% and the founder of Dot2Shape, a forward-deployed product design and engineering studio.

Open to: full-time remote, contract and client work as an AI Product Designer, Design Engineer or Founding Designer. I work across US (EST/PST), EU and GCC hours.
→ aliaziz.design`,
    },
    {
      key: "location",
      label: "Location",
      limit: 60,
      usedOn: "Every profile with a location field",
      text: "Lahore, Pakistan · Remote",
    },
    {
      key: "rateMarketplace",
      label: "Rate (marketplaces only)",
      limit: 40,
      usedOn: "Toptal, Clutch (bracket $25–$49), Contra. Never on the website, LinkedIn or the AI",
      text: "From $35/hr",
    },
    {
      key: "studioTagline",
      label: "Dot2Shape tagline",
      limit: 120,
      usedOn: "Clutch Dot2Shape, Dribbble d2s, LinkedIn experience",
      text: "Forward-deployed product design & engineering. We embed with your team and ship.",
    },
  ],

  /**
   * The profiles themselves. Only public facts live in the code; status, todos, done and notes are private
   * and live in the site database (content_docs → footprints), edited in Admin → Footprints.
   */
  platforms: [
    {
      key: "linkedin",
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/ali-aziz-ui-ux/",
      owner: "",
      status: "todo",
      fields: [{ label: "Headline", block: "headlineLong" }, { label: "About", block: "bioLong" }, { label: "Location", text: "Lahore, Punjab, Pakistan" }, { label: "Dot2Shape title", text: "Founder & Head of Design Engineering" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "toptal",
      name: "Toptal",
      url: "https://www.toptal.com/designers/resume/ali-aziz",
      owner: "",
      status: "todo",
      fields: [{ label: "Title", block: "headlineShort" }, { label: "Summary", block: "bioShort" }, { label: "Rate", block: "rateMarketplace" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "clutch",
      name: "Clutch: Ali Aziz",
      url: "https://clutch.co/profile/ali-aziz",
      owner: "",
      status: "todo",
      fields: [{ label: "Headline", block: "headlineShort" }, { label: "Bio", block: "bioShort" }, { label: "Hourly rate", block: "rateMarketplace" }, { label: "Location", block: "location" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "clutch-d2s",
      name: "Clutch: Dot2Shape",
      url: "https://clutch.co/profile/dot2shape",
      owner: "",
      status: "todo",
      fields: [{ label: "Tagline", block: "studioTagline" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "manifest",
      name: "The Manifest",
      url: "https://themanifest.com/company/ali-aziz",
      owner: "",
      status: "todo",
      fields: [],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "contra",
      name: "Contra",
      url: "https://contra.com/aliaziz_uiux",
      owner: "",
      status: "todo",
      fields: [{ label: "Headline", block: "headlineShort" }, { label: "Bio", block: "bioShort" }, { label: "Rate", block: "rateMarketplace" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "upwork",
      name: "Upwork",
      url: "https://www.upwork.com/freelancers/~01518c51401ad7cb2b",
      owner: "",
      status: "todo",
      fields: [{ label: "Title", block: "headlineShort" }, { label: "Overview", block: "bioLong" }, { label: "Location", block: "location" }, { label: "Hourly rate", block: "rateMarketplace" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "adplist",
      name: "ADPList",
      url: "https://adplist.org/mentors/ali-aziz",
      owner: "",
      status: "todo",
      fields: [{ label: "Headline", block: "headlineShort" }, { label: "Bio", block: "bioShort" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "github",
      name: "GitHub",
      url: "https://github.com/Aliaziz60",
      owner: "",
      status: "todo",
      fields: [{ label: "Bio", block: "bioMicro" }, { label: "Website", text: "https://aliaziz.design" }, { label: "Location", block: "location" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "dribbble",
      name: "Dribbble: Ali_aziz",
      url: "https://dribbble.com/Ali_aziz",
      owner: "",
      status: "todo",
      fields: [{ label: "Headline", block: "headlineShort" }, { label: "Bio", block: "bioMicro" }, { label: "Location", block: "location" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "dribbble-d2s",
      name: "Dribbble: Dot2Shape",
      url: "https://dribbble.com/d2s",
      owner: "",
      status: "todo",
      fields: [{ label: "Bio", block: "studioTagline" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "behance",
      name: "Behance",
      url: "https://www.behance.net/ali_aziz",
      owner: "",
      status: "todo",
      fields: [{ label: "Headline", block: "headlineShort" }, { label: "About", block: "bioShort" }, { label: "Location", block: "location" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "instagram",
      name: "Instagram",
      url: "https://www.instagram.com/aliaziz.design/",
      owner: "",
      status: "todo",
      fields: [{ label: "Bio", block: "bioMicro" }, { label: "Link", text: "https://linktr.ee/aliaziz.design" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "x",
      name: "X",
      url: "https://x.com/aliazizai",
      owner: "",
      status: "todo",
      fields: [{ label: "Bio", block: "bioMicro" }, { label: "Website", text: "https://aliaziz.design" }, { label: "Location", block: "location" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "linktree",
      name: "Linktree",
      url: "https://linktr.ee/aliaziz.design",
      owner: "",
      status: "todo",
      fields: [{ label: "Bio", block: "headlineShort" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "calendly",
      name: "Calendly",
      url: "https://calendly.com/aliaziz/ali_aziz",
      owner: "",
      status: "todo",
      fields: [{ label: "Profile headline", block: "headlineShort" }, { label: "Event description", text: "A short intro call about a full-time role, a contract or an AI product. Share the role or product in a line or two." }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "portfolio",
      name: "Portfolio site",
      url: "https://portfolio.aliaziz.design/",
      owner: "",
      status: "todo",
      fields: [{ label: "Title", block: "headlineShort" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
    {
      key: "resume",
      name: "Résumé PDF",
      url: "https://aliaziz.design/ali-aziz-resume.pdf",
      owner: "",
      status: "todo",
      fields: [{ label: "Title", block: "headlineShort" }, { label: "Location", block: "location" }],
      todos: [],
      notes: "",
      lastChecked: "",
      done: [],
    },
  ],
};
