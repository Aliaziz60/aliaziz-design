// Case studies. Facts only from profile-source-of-truth.md, LinkedIn, Toptal and portfolio.aliaziz.design.
// Anything marked `draft: true` in a field still needs Ali's review before launch.

export type CaseStudy = {
  slug: string;
  name: string;
  tagline: string;
  sector: string[];
  years: string;
  role: string;
  roleTag?: string; // short role shown as a tag on cards
  built: boolean; // true = I also wrote production code
  funding?: string;
  featured: boolean;
  cover?: string;
  logo?: string; // client mark for generated covers
  logoClass?: string; // height override for marks that need more room
  accent: string; // used for generated covers
  context: string;
  problem: string;
  approach: string[];
  aiLayer?: string;
  outcomes: { value: string; label: string }[];
  stack: string[];
  links?: { label: string; href: string }[];
  video?: { src: string; poster: string; caption: string };
  /** Screens in story order (e.g. early wireframe → shipped product). Real data must be anonymised. */
  journey?: { src: string; width: number; height: number; caption: string }[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "beelingo-ai",
    name: "Beelingo.AI",
    logo: "/legacy/color/beelingo.svg",
    logoClass: "h-12",
    tagline: "An AI-powered education OS for K–12 schools",
    sector: ["AI", "EdTech", "B2B SaaS"],
    years: "2025 – Dec 2026",
    role: "Co-founder · Lead Product Designer · front-end engineer",
    roleTag: "Co-founder & Lead Designer",
    built: true,
    featured: true,
    accent: "#F9DC5C",
    context:
      "Beelingo is a multi-tenant SaaS that gives schools, teachers, students and parents one place for personalised, data-driven learning — live on web, iOS, Android and tablet.",
    problem:
      "Schools run on disconnected tools. Teachers can't see who is falling behind until it's too late, administrators fly blind, and AI tools for students rarely respect a teacher's judgement.",
    approach: [
      "Defined the product vision, roadmap and go-to-market, then piloted with 3 schools across 3 countries.",
      "Designed four role-based panels — Student, Teacher, Parent, School Admin — each built around that person's daily decisions.",
      "Led the action-driven School & Teacher dashboard: at-risk alerts, AI-recommended actions, attendance trends and class analytics in one view.",
      "Designed a multi-tenant model for schools, campuses, academic years, grades and roles, with GDPR, FERPA and COPPA built into the flows.",
      "Built one component library and design system shared across all four platforms — and shipped features in the production codebase myself.",
    ],
    aiLayer:
      "Six AI learning tools (AI Tutor, Study Planner, Question Solver, Quiz Generator, Flashcards, recommendations) plus an AI Executive Summary for admins each morning. AI-generated exam questions go through a generate → teacher review → assign flow, so a human approves before students see anything.",
    outcomes: [
      { value: "3,000+", label: "students in the pilot's first month" },
      { value: "3", label: "schools across 3 countries" },
      { value: "4", label: "platforms from one design system" },
    ],
    stack: ["Figma", "Claude Code", "Cursor", "TypeScript", "Flutter", "Node.js"],
  },
  {
    slug: "propchain",
    logo: "/legacy/color/propchain.svg",
    name: "Propchain",
    tagline: "Making tokenised real-estate investing make sense",
    sector: ["Fintech", "Web3", "PropTech", "AI"],
    years: "Nov 2024 – Oct 2026",
    role: "Senior Product Designer",
    built: false,
    featured: true,
    accent: "#FFBE06",
    context:
      "Propchain unifies property data, AI-readiness and blockchain validation in one platform for investors, institutions, lenders and asset managers across 15+ countries.",
    problem:
      "Onboarding and KYC were losing investors before their first deal, and blockchain concepts — tokenisation, wallets, on-chain validation — were alienating anyone who wasn't crypto-native.",
    approach: [
      "Owned UX strategy across six product areas: onboarding, KYC, investment flows, portfolio management, tokenisation and marketplace discovery.",
      "Redesigned onboarding and KYC for both crypto-native and first-time investors.",
      "Rewrote blockchain jargon into plain-language workflows and progressive disclosure.",
      "Built a design system of 180+ reusable Figma components and partnered with founders, PMs and engineers on specs and prototypes.",
      "Prototyped an institutional LP portal in code to test flows with real data.",
    ],
    aiLayer:
      "Led design of PropAI — a conversational assistant that helps investors discover opportunities, analyse properties and decide faster.",
    outcomes: [
      { value: "~30%", label: "lower onboarding & KYC drop-off" },
      { value: "50%", label: "faster KYC completion" },
      { value: "60%+", label: "of active users adopted PropAI in 3 months" },
      { value: "~40%", label: "faster design-to-dev handoff" },
    ],
    stack: ["Figma", "Design system (180+ components)", "Next.js prototype"],
  },
  {
    slug: "revelai-health",
    logo: "/legacy/color/revelai.webp",
    name: "RevelAi Health",
    tagline: "Conversational AI for orthopaedic care teams",
    sector: ["AI", "HealthTech"],
    years: "Jun 2024 – Aug 2026",
    role: "Lead Product Designer · concept → production",
    built: false,
    funding: "$3.1M oversubscribed seed (Jun 2025) — Ulu Ventures, Symphonic Capital, Orthopedic VC, Sand Hill Angels",
    featured: true,
    accent: "#5B1FF0",
    context:
      "RevelAi coordinates musculoskeletal care: it reaches patients between visits, collects outcomes and gives care teams the insight they need to act.",
    problem:
      "Care teams pieced together clinical data and social factors — housing, transport, food access — across separate screens, so the insight they needed was buried.",
    approach: [
      "Mapped the care-coordination journey with care teams and set one rule for every screen: the most actionable insight shows first.",
      "Prototyped and tested dashboard and case-management concepts against that rule.",
      "Moved the product from data-first screens to a patient dashboard that surfaces AI insights and risk factors first.",
      "Designed for web and mobile, working daily with engineering through to production.",
    ],
    aiLayer:
      "Explainable, human-reviewed AI recommendations: every suggestion shows why it was made, and clinicians stay in control. These patterns became my article on designing for AI failure.",
    outcomes: [
      { value: "$3.1M", label: "seed round (Jun 2025)" },
      { value: "2,000+", label: "clinical users by Aug 2026" },
      { value: "1st", label: "most actionable insight on every screen" },
    ],
    stack: ["Figma", "FigJam", "Claude", "Claude Code"],
    links: [{ label: "Read: Designing for AI failure", href: "/blog/ai-failure-ux-patterns/" }],
  },
  {
    slug: "spheron-network",
    logo: "/legacy/Spheron-001.svg",
    name: "Spheron Network",
    tagline: "A decentralised GPU marketplace for AI compute",
    sector: ["AI infrastructure", "Web3", "Developer tools"],
    years: "Feb 2023 – Jul 2025",
    role: "Lead Designer",
    built: false,
    funding: "$7M+ raised — Protocol Labs, ConsenSys Mesh, Zee Prime Capital, Matrix Partners India and others",
    featured: true,
    cover: "/legacy/Portfolio-04.webp",
    video: { src: "/media/spheron-ds.mp4", poster: "/media/spheron-ds.webp", caption: "Spheron design system (Foundation) in Figma — tokens, components and docs." },
    accent: "#1E1E2E",
    context:
      "Spheron lets developers rent GPUs to train and run AI models, while providers earn by sharing hardware — a developer-first DevOps product, not a crypto toy.",
    problem:
      "Six products (Console, Provider, Explorer, Fizz Node, website and launches) had grown apart, and node operators found deployment intimidating.",
    approach: [
      "Owned UX/UI for Console, Provider, Explorer and Fizz Node, plus the website, landing pages, the $SPON airdrop and Skynet launches.",
      "Created one design system with tokens for dark and light themes across all six products.",
      "Designed the end-to-end Fizz Node deployment experience for community node operators.",
      "Led the rebrand and guided the design team.",
    ],
    aiLayer: "Agent deployment UX — designing how developers launch and monitor AI agents on decentralised compute.",
    outcomes: [
      { value: "44,000+", label: "nodes across 170+ regions at the Jul 2025 token launch" },
      { value: "6", label: "products on one design system" },
      { value: "$7M+", label: "raised from Protocol Labs and others" },
    ],
    stack: ["Figma", "FigJam", "Design tokens", "Claude"],
  },
  {
    slug: "vault-iq",
    name: "Vault.IQ",
    tagline: "AI risk intelligence for compliance teams",
    sector: ["AI", "Fintech", "RegTech"],
    years: "",
    role: "Lead Product Designer · concept → production",
    built: false,
    featured: true,
    accent: "#6B3CF5",
    context:
      "Vault.IQ helps risk and compliance teams screen people and companies — sanctions, PEP, adverse media and corporate records — in one place.",
    problem: "Analysts were stitching research together from several tools and tabs, which was slow and easy to get wrong.",
    approach: [
      "Designed a single profile view that combines four risk lenses instead of four tools.",
      "Designed real-time risk monitoring with automated reports for ongoing due diligence.",
      "Built the analytics dashboard for team leads.",
    ],
    aiLayer: "AI-powered screening and monitoring, designed so analysts can review and verify findings before they act.",
    outcomes: [
      { value: "1", label: "platform replacing scattered research tools" },
      { value: "4", label: "risk lenses in one profile view" },
      { value: "Live", label: "monitoring with automated reports" },
    ],
    stack: ["Figma", "FigJam", "Claude", "Claude Code"],
  },
  {
    slug: "qi-card",
    logo: "/legacy/color/qi.webp",
    name: "Qi Card — QiBot",
    tagline: "An AI knowledge base for a Mastercard-powered payments company",
    sector: ["AI", "Fintech", "Enterprise"],
    years: "",
    role: "Product Designer",
    built: false,
    featured: true,
    accent: "#F2C200",
    context: "Qi Card is a major payment card and digital financial services platform in Iraq, issuing Mastercard cards. Internal teams needed fast, reliable answers about products and policies.",
    problem: "Staff lost time searching documents and asking colleagues for answers that already existed somewhere.",
    approach: [
      "Designed an AI-first interface for asking questions in plain language.",
      "Showed sources alongside every answer so staff could verify before acting.",
      "Designed for internal rollout to thousands of users across teams.",
    ],
    aiLayer: "Retrieval-backed answers with source citations, so trust is earned answer by answer.",
    outcomes: [
      { value: "2,600+", label: "internal users" },
      { value: "3x", label: "faster access to financial answers" },
    ],
    stack: ["Figma", "Conversational UX"],
  },
  {
    slug: "betts-connect",
    logo: "/legacy/color/betts.svg",
    name: "Betts Connect & Connect AI",
    tagline: "The recruiting platform hiring teams at OpenAI, Asana, Zendesk and Cisco use",
    sector: ["Recruiting", "B2B SaaS", "AI"],
    years: "2019 – present",
    role: "Lead Product Designer",
    built: false,
    featured: true,
    cover: "/legacy/Portfolio-03.webp",
    accent: "#F64B1C",
    context: "Betts Recruiting places sales, marketing and customer-success talent at tech companies. Betts Connect is its flagship platform, used by hiring teams at companies like OpenAI, Asana, Zendesk and Cisco. Connect AI pairs AI with Betts' referral network. I designed the product from scratch, and it is the work I'm proudest of.",
    problem: "Recruiters were running everything through Salesforce, email and spreadsheets, and scheduling alone ate a big part of their week. Three audiences (recruiters, hiring clients and candidates) each needed their own experience on one platform.",
    approach: [
      "Designed the whole platform from scratch, starting with a design studio workshop with 12 Betts recruiters and leaders.",
      "Moved recruiter work out of Salesforce into one platform, with separate experiences for recruiters, hiring clients and candidates.",
      "Used user research, iterative prototyping and testing to shape every major feature.",
      "Designed Connect AI to help hiring managers find GTM talent beyond standard LinkedIn outreach.",
    ],
    outcomes: [
      { value: "0 → 1", label: "designed from scratch, end to end" },
      { value: "OpenAI", label: "plus Asana, Zendesk and Cisco hire with it" },
      { value: "3", label: "sides of the marketplace" },
    ],
    stack: ["Figma", "Miro", "Prototyping", "User research"],
    journey: [
      { src: "/portfolio/betts-wireframe-2019.webp", width: 932, height: 784, caption: "2019: an early wireframe of the candidate profile hiring clients see, from the first version I designed." },
      { src: "/portfolio/betts-connect-hub.webp", width: 1456, height: 839, caption: "Today: Connect Hub gives each recruiter their prioritised action items, with AI-recommended next steps for every open role." },
      { src: "/portfolio/betts-connect-ai.webp", width: 1456, height: 839, caption: "Today: Connect AI ranks candidates for a role with a match score, and recruiters can refine the search by chatting with the AI." },
    ],
  },
  {
    slug: "seaserv-digital-purser",
    name: "SeaServ & Digital Purser",
    tagline: "Operations software for luxury yachts and their crews",
    sector: ["Maritime", "B2B SaaS"],
    years: "",
    role: "Product architect · designer · engineer (Digital Purser)",
    built: true,
    featured: false,
    accent: "#0B3B5C",
    context: "SeaServ runs guest and crew operations for luxury yachts. Digital Purser handles crew, compliance and day-to-day operations.",
    problem: "Crews work at sea with patchy connectivity, juggling compliance and guest requests across paper and chat apps.",
    approach: [
      "Architected SeaServ's guest and crew mobile apps, chief dashboard and super-admin portal, with a unified design system and brand refresh.",
      "Designed and built Digital Purser's web platform in TypeScript.",
      "Built the offline-first Flutter crew app so work continues without a signal.",
    ],
    outcomes: [
      { value: "4", label: "apps on one system (SeaServ)" },
      { value: "Offline", label: "first crew app" },
    ],
    stack: ["Figma", "Flutter", "Node.js", "TypeScript"],
  },
  {
    slug: "dubai-mall",
    name: "The Dubai Mall",
    tagline: "Redesigning the app for one of the world's largest malls",
    sector: ["Retail", "Enterprise", "Mobile"],
    years: "2019 – 2020",
    role: "Product Design Consultant (Emaar)",
    roleTag: "Design Consultant",
    built: false,
    featured: true,
    cover: "/legacy/Portfolio-001.webp",
    logo: "/legacy/Logo-03.svg",
    logoClass: "h-16",
    accent: "#8C7B66",
    context: "Emaar's Dubai Mall app serves millions of visitors with shopping, dining and entertainment.",
    problem: "The existing app had grown inconsistent and needed a refreshed experience and a design system that could scale.",
    approach: [
      "Gathered requirements and ran a full UI inventory.",
      "Created the design system and visual guidelines.",
      "Designed App Store and Google Play launch visuals and micro-interaction animations.",
    ],
    outcomes: [
      { value: "Millions", label: "visitors served by the app" },
      { value: "1", label: "design system for the app" },
    ],
    stack: ["Sketch", "Principle", "Zeplin", "After Effects"],
  },
];

export const shipped = [
  { name: "LeadShape", what: "Lead CRM SaaS", stack: "Next.js · TypeScript", href: "https://leadshape.app" },
  { name: "Digital Purser", what: "Yacht crew & compliance platform + offline-first crew app", stack: "TypeScript · Flutter" },
  { name: "Niyyah", what: "Platform v2: API, PWA, landing site and native apps", stack: "Laravel · React PWA · Astro · Flutter" },
  { name: "Padosi", what: "Mobile app with backend and admin portal", stack: "Flutter · Node.js · TypeScript" },
  { name: "Shield Agro", what: "Website, CMS and an AI sales bot", stack: "TypeScript · AI" },
  { name: "Dot2Shape CRM", what: "Internal intelligence CRM", stack: "Next.js" },
  { name: "aliaziz.design", what: "This site — design, code and the AI assistant", stack: "Next.js · Node.js · Claude", href: "https://github.com/Aliaziz60" },
] as const;

/** Home "Selected work" order: AI products first, then the big enterprise brands. */
export const FEATURED_ORDER: string[] = ["revelai-health", "propchain", "spheron-network", "vault-iq", "betts-connect", "beelingo-ai", "dubai-mall", "qi-card"];
export const featuredStudies = FEATURED_ORDER.map((slug) => caseStudies.find((c) => c.slug === slug && c.featured)).filter((c): c is CaseStudy => !!c);

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);

/** Lifetime totals, confirmed by Ali (15 Dec 2026). The covers below are only examples. */
export const deckTotal = "30+";
export const brandTotal = "100+";
/** Brand work Ali named when confirming the totals. */
export const brandHighlights = ["Emaar One", "The Dubai Mall", "CloudKitchen", "Propchain", "RiverMate", "Spheron"] as const;

/** Pitch decks and brand systems (covers only; from the Dot2Shape portfolio). */
export const brandWork = [
  { name: "Spheron Network", kind: "Pitch deck · fundraise", img: "/portfolio/spheron-deck.webp" },
  { name: "Voicera (formerly Elevate AI)", kind: "Pitch deck", img: "/portfolio/elevate-deck.webp" },
  { name: "Voicera (formerly Elevate AI)", kind: "Brand identity", img: "/portfolio/elevate-brand.webp" },
  { name: "Zarea", kind: "Pitch deck", img: "/portfolio/zarea-deck.webp" },
  { name: "Lumiere Capital", kind: "Investor deck", img: "/portfolio/lumiere-deck.webp" },
  { name: "Betts Recruiting", kind: "Equity guide", img: "/portfolio/betts-equity.webp" },
  { name: "TerraAI", kind: "Brand guidelines", img: "/portfolio/terra-brand.webp" },
  { name: "DealerTalk", kind: "Logo & brand", img: "/portfolio/dealertalk-brand.webp" },
  { name: "Fine Nipona", kind: "Brand guide", img: "/portfolio/finenipona-brand.webp" },
] as const;
