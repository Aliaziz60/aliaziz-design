// Single source of truth for the site. Mirrors /Volumes/Drive O/Ali Aziz/profile-source-of-truth.md.
// Every page, the JSON-LD, llms.txt and the AI assistant read from here — change facts here only.

const CLUTCH = { rating: "4.9", reviews: 9 } as const;

export const profile = {
  name: "Ali Aziz",
  title: "AI-Native Product Designer & Design Engineer",
  oneLiner: "I design and ship AI products — from idea to production.",
  experience: "Experienced, hands-on product designer and design engineer — from 0→1 startups to enterprise teams",
  location: "Lahore, Pakistan",
  hours: "Remote · works across US (EST/PST), UK/EU & GCC time zones",
  engagement: ["Full-time (remote)", "Contract", "Client projects"],
  // The number is deliberately not published on the site or by the AI (decided 16 Dec 2026).
  // Marketplaces (Toptal, Clutch, Contra) still list a rate.
  rate: "On request · depends on scope and engagement",
  funding: "$10M+ raised by VC-backed products I designed (as of Dec 2026)",
  email: "hello@aliaziz.design",
  /** On-site booking (Admin → Bookings). Replaced Calendly on 16 Dec 2026. */
  bookCall: "/book/",
  site: "https://aliaziz.design",
  studio: {
    name: "Dot2Shape",
    role: "Founder & Head of Design Engineering",
    since: "Jul 2020",
    tagline: "Forward-deployed product design & engineering — we embed with your team and ship.",
    url: "https://dot2shape.com",
  },
  credentials: [
    "Toptal Verified Expert — Top 3%",
    `Clutch ${CLUTCH.rating}★ (${CLUTCH.reviews} verified reviews)`,
    "Dot2Shape on Clutch 5.0★ (14 reviews)",
  ],
  education: [
    "MA Information Technology in Visual Design — University of the Punjab (2012–14)",
    "Visual Communication — National College of Arts, Lahore (2014–15)",
  ],
  certifications: [
    "IBM Enterprise Design Thinking Practitioner",
    "IxDF — Agile Methods for UX Design",
    "IxDF — The Practical Guide to Usability",
    "IxDF — Design Thinking",
    "LinkedIn — Becoming an AI-First Product Leader",
  ],
  /** As shown on clutch.co/profile/ali-aziz (checked 14 Dec 2026). The one place to change it. */
  clutch: CLUTCH,
  values: "I don't take on casino, gambling or alcohol businesses.",
  socials: {
    linkedin: "https://www.linkedin.com/in/ali-aziz-ui-ux/",
    github: "https://github.com/Aliaziz60",
    toptal: "https://www.toptal.com/designers/resume/ali-aziz",
    clutch: "https://clutch.co/profile/ali-aziz",
    upwork: "https://www.upwork.com/freelancers/~01518c51401ad7cb2b",
    dribbble: "https://dribbble.com/Ali_aziz",
    behance: "https://www.behance.net/ali_aziz",
    x: "https://x.com/aliazizai",
    instagram: "https://www.instagram.com/aliaziz.ai/",
    contra: "https://contra.com/aliaziz_uiux",
    adplist: "https://adplist.org/mentors/ali-aziz",
    linktree: "https://linktr.ee/aliaziz.design",
  },
} as const;

export const stack = {
  design: ["Figma (variables, tokens, components)", "Figma Make", "FigJam", "Prototyping", "Design systems", "Motion & Lottie", "Accessibility (WCAG)"],
  build: ["Claude Code", "Cursor", "TypeScript", "Next.js", "React", "Astro", "Flutter / Dart", "Laravel", "Node.js", "MongoDB", "SQLite", "n8n", "GitHub"],
  ai: ["Agentic & conversational UX", "LLM evals & AI quality", "Explainability & trust", "Human-in-the-loop", "AI failure states", "MCP & AI agents", "v0 / Lovable", "AI automations"],
} as const;

export const domains = ["AI", "B2B SaaS", "HealthTech", "EdTech", "Fintech & Web3", "PropTech", "Recruiting", "Maritime", "E-commerce"] as const;


/** Headline outcome cards (kept from the previous site, with corrected attribution). */
export const outcomes = [
  { value: "Millions", label: "Visitors on The Dubai Mall app", detail: "App redesign and design system for Emaar's flagship mall.", client: "The Dubai Mall", logo: "/legacy/Logo-03.svg", logoClass: "h-10", appIcon: "/legacy/color/dubai-mall-app-icon.png" },
  { value: "3-sided", label: "Recruiting marketplace", detail: "Led design for Betts Connect and Connect AI, its AI talent finder.", client: "Betts Recruiting", logo: "/legacy/color/betts.svg" },
  { value: "$3.1M", label: "Oversubscribed seed", detail: "Conversational AI for orthopaedic care teams, with 2,000+ clinical users by Aug 2026.", client: "RevelAi Health", logo: "/legacy/color/revelai.webp" },
  { value: "$7M+", label: "Raised from top VCs", detail: "GPU compute marketplace backed by Protocol Labs; 44,000+ nodes across 170+ regions at its Jul 2025 token launch.", client: "Spheron Network", logo: "/legacy/Spheron-001.svg" },
  { value: "60%+", label: "Adopted PropAI in 3 months", detail: "AI assistant for property investors, plus ~30% lower KYC drop-off.", client: "Propchain", logo: "/legacy/color/propchain.svg" },
  { value: "3x", label: "Faster financial answers", detail: "AI knowledge base serving 2,600+ internal users.", client: "Qi Card", logo: "/legacy/color/qi.webp" },
] as const;

export const clientGroups: { group: string; names: string[] }[] = [
  { group: "AI & SaaS", names: ["Spheron Network", "RevelAi Health", "Propchain", "Beelingo.AI", "Maharat.ai", "Locumate.ai", "xiQ", "Connect AI", "Betts Recruiting", "Vault.IQ", "Voicera", "myPosterService"] },
  { group: "Enterprise, retail & hospitality", names: ["The Dubai Mall (Emaar)", "Majid Al Futtaim", "Address Hotels", "Reel Cinemas", "Vea Water"] },
  { group: "Healthcare", names: ["Ethizo", "Cura4U", "TRC Healthcare", "Locumate.ai", "Zoe Fit", "Clover Care", "AppifyTech"] },
  { group: "Fintech", names: ["Qi Card", "Propchain", "TS Capital"] },
  { group: "Education", names: ["King Saud University", "Beelingo.AI", "Maharat.ai"] },
  { group: "Sports & lifestyle", names: ["TGR (Tiger Woods Ventures)", "PopStroke", "Engine", "Evolusea"] },
  { group: "Mobility, logistics & maritime", names: ["Safr", "Transfocus Solutions", "SeaServ", "Digital Purser", "Purser Collective"] },
  { group: "Media & automotive", names: ["JTM — Joyful Treasures Media", "DealerTalk", "MotorCut", "Kawtheron"] },
  { group: "Climate", names: ["Blu-Label"] },
  { group: "E-commerce & DTC", names: ["KAS Fragrances", "Sensica", "Just Oliva", "Floova", "The Art Neon", "Cozy PetCritter", "Calma Shoes", "V Shield", "Pizza Party Card Deck", "Paylando", "So Fetch K9", "Infinitum"] },
];

/** Shown in the scrolling client wall on the home page. */
export const featuredClients = [
  "The Dubai Mall", "Majid Al Futtaim", "Address Hotels", "King Saud University", "Qi Card", "TGR · Tiger Woods Ventures",
  "PopStroke", "Spheron Network", "Propchain", "RevelAi Health", "Betts Recruiting", "xiQ", "Maharat.ai", "Locumate.ai",
  "Ethizo", "Safr", "Blu-Label", "Reel Cinemas", "MotorCut", "DealerTalk",
] as const;

/**
 * Testimonials: verified Clutch reviews plus LinkedIn recommendations (only the ones Ali shows on his
 * profile). Short pull-quotes, lightly trimmed; full text on Clutch / LinkedIn. Roles are current titles.
 */
export const testimonials = [
  { quote: "Delivered better than we expected — organised, on time, with regular progress reports.", name: "Greg Falesnik", role: "CEO, MZ North America", source: "Clutch" },
  { quote: "Strong focus on the small details and fast responses. Clear wireframes made our development faster.", name: "Mike Kerr", role: "Head of Engineering, Callum", source: "Clutch" },
  { quote: "Thorough user research, and the project came in on time and on budget.", name: "Maria Loizou", role: "Chapter Lead, The Media Dinner Club", source: "Clutch" },
  { quote: "The UI handled patient acuity in the ED and met every regulatory requirement — and he was always punctual.", name: "Jason Garcia", role: "Director, Clover Care", source: "Clutch" },
  { quote: "Account creation went up 22% and conversion improved after the redesign.", name: "Sabir Hussain", role: "Co-Founder & CEO, eBridge", source: "Clutch" },
  { quote: "Responsive, with clear documentation from start to finish.", name: "Ignacio Chehade", role: "VP, American Marketing Association Toronto", source: "Clutch" },
  { quote: "As creative partners on Safr, I was impressed by how he balanced strategy, creative concepts and practical constraints. Big-picture skills matched by a keen eye and real attention to detail.", name: "Ali Nawaz", role: "Engineering partner for scale-ups", source: "LinkedIn" },
  { quote: "A creative, inquisitive and solutions-oriented peer who pushes the boundaries, with a keen eye for design.", name: "Hassan Dar", role: "Senior Android Engineer, Tandem", source: "LinkedIn" },
  { quote: "His understanding of user experience is unlike anything I've seen. He always surprises the team with his creativity and design vision.", name: "Muhammad Wasim", role: "Senior iOS Engineer, Transfer Galaxy", source: "LinkedIn" },
  { quote: "Truly a professional. He listens, designs exactly what you asked for, and takes real pride in his work.", name: "John Olufemi Adeniji", role: "President & CEO, Dabeth Industries", source: "LinkedIn" },
  { quote: "Not only an amazing designer: innovative, always looking for fresh ideas that exceed his clients' goals.", name: "Ehsan Fida", role: "Senior Java Developer", source: "LinkedIn" },
  { quote: "In-depth knowledge of UI/UX design, strong drive, and always looking to improve his work.", name: "Syed Abdullah", role: "Lead Software Engineer", source: "LinkedIn" },
  { quote: "His UI designs are concise, elegant, attractive and user-friendly.", name: "Sikandar Maqbool", role: "Technical Lead, AI/ML", source: "LinkedIn" },
  { quote: "A strong, goal-oriented team player. With every problem there was a solution.", name: "Rizwan Ghaznavi", role: "Full-Stack Architect", source: "LinkedIn" },
  { quote: "He understands how users and technology communicate, and designs interactions with well-thought-out behaviours.", name: "Sabir Hussain", role: "Founder, ObjectSingle", source: "LinkedIn" },
  { quote: "Full of creative ideas, with a great command of the tools to make web and mobile UI that looks great and is easy to use.", name: "Ahtesham Asif", role: "Software Engineer, NCR Atleos", source: "LinkedIn" },
  { quote: "Always willing to work hard to achieve the right results.", name: "Muin Ali Saiyed", role: "Senior AI Engineer", source: "LinkedIn" },
] as const;

export const services = [
  {
    name: "AI Design Sprint",
    time: "24–48 hours",
    body: "Rough idea → mapped user flows → AI-explored directions → expert decisions → a clickable prototype you can test with users or investors.",
  },
  {
    name: "Fractional design lead",
    time: "Monthly",
    body: "Senior product design leadership embedded in your team: strategy, design system, rituals and hands-on design for 0→1 or scaling products.",
  },
  {
    name: "Design + build",
    time: "4–12 weeks",
    body: "Figma to production. I design and write the front-end (Next.js / Flutter) with Claude Code and Cursor, so what ships matches what was designed.",
  },
  {
    name: "Forward-deployed team",
    time: "Via Dot2Shape",
    body: "Need more hands? My studio embeds product designers and engineers with your team to ship production-ready products.",
  },
] as const;

/** Questions on Hire me (also sent to search engines and AI assistants as FAQPage data). Answers only from confirmed facts. */
export const hireFaq = [
  {
    q: "What roles are you open to?",
    a: "Senior and lead product design, AI product design, design engineering and founding-designer roles. I'm open to full-time remote roles, contracts and select client projects.",
  },
  {
    q: "What are your rates?",
    a: "It depends on the role and the scope. For a full-time role, share the salary band; for a project, a few lines on what you need. I'll reply within one working day with a clear number.",
  },
  {
    q: "How soon can you start?",
    a: "Usually within two to four weeks of agreeing the details.",
  },
  {
    q: "Which time zones do you work in?",
    a: "I'm based in Lahore, Pakistan and work fully remote. I give at least four hours of overlap with US Eastern time every working day, and also work with UK/EU and GCC teams.",
  },
  {
    q: "Do you write code as well as design?",
    a: "Yes. I design in Figma and write production front-end in React / Next.js and Flutter, working inside your codebase with Claude Code and Cursor, so what ships matches the design.",
  },
  {
    q: "How do you use AI in your design work?",
    a: "AI speeds up the systematic parts: summarising research, exploring several directions quickly and building clickable prototypes. Every product and design decision stays with me.",
  },
  {
    q: "What kinds of projects do you take on?",
    a: "AI design sprints (24–48 hours), fractional design leadership (monthly) and design + build engagements (4–12 weeks). For bigger teams, my studio Dot2Shape can embed designers and engineers.",
  },
  {
    q: "Is there any work you don't take on?",
    a: "I don't take on casino, gambling or alcohol businesses.",
  },
];

/**
 * How I work. Each step says what AI speeds up and what stays a human decision.
 * Tools are only ones Ali actually uses (see profile-source-of-truth.md).
 */
export const process = [
  {
    step: "Discover",
    body: "Interviews, data and a 48-hour discovery to find the real problem — not just the requested feature.",
    ai: ["Summarise interview notes and transcripts into themes", "Audit analytics and support tickets for patterns"],
    human: ["Run the interviews and ask the follow-ups", "Choose the problem worth solving"],
    tools: ["Claude", "Analytics"],
    output: "Problem statement and success metric",
  },
  {
    step: "Explore with AI",
    body: "Several directions explored fast with Claude, Figma Make and v0, then narrowed by judgement, not by what the tool produced.",
    ai: ["Generate several flows and layouts in hours, not weeks", "Prototype each direction so it can be clicked, not imagined"],
    human: ["Narrow by judgement, not by what the tool produced", "Pick the direction that fits users and the business"],
    tools: ["Claude", "Figma Make", "v0"],
    output: "One chosen direction, clickable",
  },
  {
    step: "Design the system",
    body: "Figma with variables and tokens; every component specced for states, edge cases and accessibility.",
    ai: ["Draft component variants and edge-case states", "QA and audit copy, contrast and missing states"],
    human: ["Own the visual language and the details", "Spec every component for states and accessibility"],
    tools: ["Figma", "Variables & tokens"],
    output: "Design system and specced screens",
  },
  {
    step: "Build in code",
    body: "Claude Code and Cursor turn the design into a working product — Next.js, Flutter, Node — that I review line by line.",
    ai: ["Turn designs and tokens into working components", "Scaffold screens, APIs and tests"],
    human: ["Review every line before it ships", "Make the architecture and quality calls"],
    tools: ["Claude Code", "Cursor", "Next.js", "Flutter", "Node"],
    output: "A working product, not a handoff file",
  },
  {
    step: "Evaluate",
    body: "Usability tests, analytics and LLM evals on the AI features before launch, with clear launch criteria.",
    ai: ["Run LLM evals on the AI features", "Spot failure patterns across test sessions"],
    human: ["Run usability tests with real users", "Set the launch criteria and say go or no-go"],
    tools: ["LLM evals", "Usability tests", "Analytics"],
    output: "Launch decision against clear criteria",
  },
  {
    step: "Ship & learn",
    body: "Production rollout, metrics in the first weeks, then iterate on what users actually do.",
    ai: ["Watch metrics and summarise what changed", "Group feedback into the next fixes"],
    human: ["Decide what to iterate on next", "Feed the learning back into discovery"],
    tools: ["Analytics", "Claude"],
    output: "Shipped, measured, and back to Discover",
  },
] as const;

export const nav = [
  { href: "/work/", label: "Work" },
  { href: "/about/", label: "About" },
  { href: "/blog/", label: "Writing" },
  { href: "/hire/", label: "Hire me" },
] as const;
