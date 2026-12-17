/**
 * Approved short briefs for each project/client, from Ali's "Ali Aziz Work" Google Doc (updated 17 Dec 2026).
 * Used by the site AI as the base answer for project questions. Most of this work is under NDA:
 * beyond these briefs the AI stays general and invites a call.
 */
export type ProjectBrief = { name: string; summary: string; role?: string; url?: string; points: string[] };

export const projectBriefs: ProjectBrief[] = [
  {
    name: "Spheron Network",
    summary: "A decentralised compute network for AI: GPUs, AI models, no-code agents and community nodes under one brand.",
    role: "Brand and Product Designer",
    points: [
      "Redesigned the logo and website, and redesigned all six products, including Console, Skynet and Fizz Node.",
      "Built one design system across every product, with light and dark themes.",
      "Designed AI flows where people deploy a model in one click, test it in a playground, or launch an agent on Skynet without writing code.",
    ],
  },
  {
    name: "RevelAi Health",
    summary: "An AI layer for orthopaedic care teams that handles triage, notes and follow-ups, day and night.",
    role: "Lead Product Designer",
    points: [
      "Led design for two years across 9 modules on web and mobile, now used by 2,000+ clinical users.",
      "Designed the AI agents, the triage queue and the Scribe tool, which drafts notes and flags prior-auth, HCC and coding gaps before anything reaches the EHR.",
      "Built in safeguards so clinicians can trust the AI: every answer shows its source, and nothing reaches the patient record without a human click.",
    ],
  },
  {
    name: "Propchain",
    summary: "The infrastructure layer for real estate across Propchain and Prop.com, with property data verified on-chain and ready for AI.",
    role: "Senior Product Designer",
    points: [
      "Designed six product areas, including Prop AI, which pulls key figures from deal documents and links each one to its source page and a confidence score.",
      "Rebuilt the PROPC dApp so staking, bridging and rewards are explained in plain words, with yield, lock-up period and penalties shown before signing.",
      "Built one design system for four brands, used from the product to the websites, social posts and investor decks.",
    ],
  },
  {
    name: "Beelingo.AI",
    summary: "An AI-powered operating system for K–12 schools.",
    role: "Co-founder",
    points: [
      "Set the vision, roadmap and go-to-market, and piloted it with 3 schools in 3 countries.",
      "Designed four role-based panels (Student, Teacher, Parent, Admin), each built around that person's daily decisions.",
      "Led the school and teacher dashboard: at-risk alerts, AI-recommended actions and class analytics in one view.",
    ],
  },
  {
    name: "Betts Recruiting",
    summary: "The recruiting platform used to hire for OpenAI, Asana, Zendesk and Cisco.",
    role: "Lead Product Designer",
    points: [
      "Designed the platform from scratch, starting with a workshop with 12 Betts recruiters and leaders.",
      "Moved recruiter work out of Salesforce into one platform, with separate experiences for recruiters, hiring clients and candidates.",
      "Built Connect Hub, the client home where hiring teams track open roles, candidates and next actions.",
    ],
  },
  {
    name: "Connect AI",
    summary: "An AI hiring assistant inside the Betts Connect platform.",
    role: "Lead Product Designer",
    points: [
      "Designed an AI flow that turns a plain-language brief (role, location, experience, pay) into a ready-to-publish job.",
      "Generates must-have and nice-to-have criteria that recruiters and clients can review, tick and edit before publishing.",
      'Made ConnectAI available on every page through a side rail, with quick actions like "Create a job" and "Source candidates."',
    ],
  },
  {
    name: "Vault.IQ",
    summary: "An AI risk intelligence and decision-support platform for reputational risk and compliance teams.",
    role: "Lead Product Designer",
    points: [
      "Led product strategy, architecture and AI product design, bringing research, analysis, monitoring and decisions into one platform.",
      "Designed a single profile view that combines four risk lenses, with AI research, risk scoring and trend detection built in.",
      "Designed real-time risk monitoring, automated reports and an analytics dashboard for team leads, cutting manual analysis and reporting.",
    ],
  },
  {
    name: "myPosterService",
    summary: "B2B HR compliance software for US employers.",
    points: [
      "Designed the platform that delivers and tracks the federal and state labour-law posters every US workplace must display.",
      "Designed the compliance training side, with courses such as harassment prevention for every employee.",
      "Owned the UX across both products, so HR teams can see compliance status in one place.",
    ],
  },
  {
    name: "The Dubai Mall (Emaar)",
    summary: "Full redesign of the mobile app for one of the world's most-visited malls, used by millions.",
    role: "Product Design Consultant",
    points: [
      "Redesigned the core app features: the Wi-Fi wall, in-app navigation, the rewards programme, smart receipt scanning, and Find My Vehicle / Plan My Parking.",
      "Designed a retail dashboard for tenants showing footfall, customer counts, rent and store performance.",
      "Created the design system, the App Store and Google Play visuals, and the micro-interactions.",
    ],
  },
  {
    name: "Majid Al Futtaim (VOX Cinemas)",
    summary: "The VOX Cinemas mobile app.",
    points: [
      "Ran a usability evaluation of the existing app.",
      "Turned each problem found into a design fix, with the reasoning behind it.",
      "Designed and prototyped the proposed new app.",
    ],
  },
  {
    name: "Ethizo",
    summary: "An all-in-one EHR and practice management platform for healthcare practices, across web, patient portal and mobile.",
    points: [
      "Led product strategy, architecture and UX/UI, bringing records, scheduling, billing, documentation and care management into one platform.",
      "Designed connected provider and patient experiences, including telemedicine, chronic care management and remote patient monitoring.",
      "Built a HIPAA/HITECH-compliant foundation that supports multiple specialties and care settings.",
    ],
  },
  {
    name: "SeaServ",
    summary: "Operations software for luxury yachts and their crews.",
    role: "Product Architect",
    points: [
      "Architected four products: a guest app, a crew app, a chief dashboard and a super-admin portal.",
      "Designed guest services such as onboard bookings, and live vessel tracking for operations.",
      "Delivered a unified design system and a brand refresh across every product.",
    ],
  },
  {
    name: "Digital Purser",
    summary: "Crew and vessel management for yacht pursers, from Purser Collective.",
    role: "Product Architect",
    points: [
      "Designed and built the web portal in TypeScript: yacht setup, crew lists, and crew profiles with documents, employment and travel details.",
      "Built the offline-first Flutter crew app, so work continues without a signal at sea.",
      "Added profile sharing and invites, so crews can take their records from yacht to yacht.",
    ],
  },
  {
    name: "Purser Collective",
    summary: "The parent brand for yacht pursers, covering training, digital products and community.",
    points: [
      "Created the parent brand identity and its product brands, starting with Digital Purser.",
      "Designed one brand system that connects training, software and community under one name.",
      "Designed and built the website, with an interactive light and dark theme.",
    ],
  },
  {
    name: "Address Hotels + Resorts (Emaar Hospitality)",
    summary: "A luxury hotel and residences brand. Ali redesigned its website and booking experience so it scales across devices.",
    role: "Product Designer",
    points: [
      "Mapped the navigation and booking flows, then built wireframes, a component style guide and marketing guidelines for desktop, tablet and mobile.",
      "Rebuilt the booking widget so it works from every page, and added multi-room booking with add-ons, a clearer checkout and a confirmation page.",
      "Booking conversion rose from 4–7.4% to 34%. Revenue and page views each grew 26%, and bounce rate fell 20% (Google Analytics, 2020–21).",
    ],
  },
  {
    name: "Locumate.ai",
    summary: "An on-demand platform that fills staff shifts in order: a company's own employees first, then trusted past hires or contractors, then verified marketplace professionals, with agencies used only as a last resort.",
    url: "https://locumate.ai/",
    points: [
      "Designed the product for hospitals and clinics, schools and childcare centres, recruitment agencies and pharmacy groups.",
      "Designed automated matching, the system that offers shifts in that order, the verified marketplace, links to HR, payroll and rostering tools, and next-day pay for workers.",
      "Locumate reports staffing costs cut by up to 40%, with shifts filled in as little as 14 seconds.",
    ],
  },
  {
    name: "Reel Cinemas (Emaar Entertainment)",
    summary: "Emaar Entertainment's UAE cinema chain, with locations at Dubai Mall, Dubai Marina Mall and The Springs Souk.",
    url: "https://www.reelcinemas.com/en-ae/",
    points: [
      "Designed the mobile app, where people can browse showtimes, book tickets, choose seats, order food and drinks, and manage bookings.",
      "Designed for every format Reel offers, including Platinum Suites, Dolby Cinema, ScreenX and Reel Junior.",
    ],
  },
  {
    name: "TRC Healthcare",
    summary: "A company that trains healthcare and pharmacy professionals, with compliance training and continuing education (CE) courses. It supports over 1M clinicians a year and says 80% of US pharmacists use its tools.",
    url: "https://trchealthcare.com/",
    points: [
      "Designed the TRC Healthcare website and product.",
      "Extended the work to its sister brands: Elite Learning, a CE provider serving 400,000+ professionals with 1,100+ courses, and FHEA, which has prepared 190,000+ nurse practitioners for certification.",
    ],
  },
  {
    name: "Voicera (formerly Elevate AI)",
    summary: "An AI product, Sincerity™, that analyses audio, video or both and returns a sincerity score. Companies build it into their own products through an API.",
    url: "https://voicera.io/",
    points: [
      "Designed the product experience, including the sincerity score with a confidence level and a \"review recommended\" flag.",
      "Created the brand identity and the investor pitch deck.",
    ],
  },
  {
    name: "xiQ",
    summary: "A sales and marketing platform that adds personality-based (DISC) insights to sales intelligence and content marketing.",
    url: "https://xiqinc.com/xiq-for-marketing/",
    points: [
      "Designed the xiQ Workbench, the content tool that helps teams curate content and personalise it for their audience.",
      "Designed it to sit alongside xiQ's AI features, such as emails tailored to each prospect's personality type, audience matching and lead engagement scores.",
    ],
  },
  {
    name: "Cura4U",
    summary: "A one-stop healthcare app where people find, book and pay for lab tests, imaging, online consultations and wellness services, mostly paying out of pocket.",
    url: "https://cura4u.com/",
    points: [
      "Designed the complete mobile app, so patients can search, book and manage care from their phone, see prices before booking, and get same-day appointments.",
      "The app covers 3,000+ lab locations and 900+ radiology centres across all 50 states, and is rated 4.8 on the App Store.",
    ],
  },
  {
    name: "Zoe Fit",
    summary: "An Australian fitness, health and wellbeing business.",
    url: "https://www.zoefit.com.au/",
    points: [
      "Designed the product experience.",
    ],
  },
  {
    name: "TS Capital / Midas Labs",
    summary: "A growth partner that helps early-stage SaaS founders reach product-market fit and $10M+ ARR.",
    points: [
      "Designed and built the website for desktop and mobile.",
      "Laid out services, founder testimonials and built-in meeting booking, all in a dark, premium style.",
    ],
  },
  {
    name: "Qi Card",
    summary: "Iraq's largest card issuer and acquirer.",
    role: "Product Designer",
    url: "https://qi.iq/en/home",
    points: [
      "Designed the web and mobile app experience, including Super Qi, which won Most Innovative Banking & Digital Payment App in Iraq in 2025.",
      "Designed QiBot, an AI knowledge base where staff ask questions in plain language and every answer shows its source.",
    ],
  },
  {
    name: "King Saud University",
    summary: "The Deanship of Human Resources website at King Saud University (KSU).",
    url: "https://dfpa.ksu.edu.sa/en",
    points: [
      "Designed the website for KSU's Deanship of Human Resources, which serves the university's employees.",
      "Put HR services, e-services, regulations and forms in one place for staff.",
    ],
  },
  {
    name: "PopStroke (TGR / Tiger Woods Ventures)",
    summary: "Golf-entertainment venues from Tiger Woods Ventures and PopStroke.",
    points: [
      "Designed the mobile app: venue home, Eat & Drink menus, Play & Leaderboard, upcoming events and party booking.",
      "Added profile rewards and event sign-ups to bring guests back between visits.",
    ],
  },
  {
    name: "Evolusea",
    summary: "A faith-based space to grow, with daily wisdom, reflective journaling and AI guidance.",
    points: [
      "Designed the mobile app from MVP to post-MVP: wisdom stories, daily quotes for premium users, achievements, events and chat.",
      "Built its component library and style guide, ran a UX audit and designed the App Store graphics.",
      "Designed the landing page in English, Indonesian and Thai.",
    ],
  },
  {
    name: "Safr",
    summary: "A ride-sharing app built for women's safety, which has since moved into non-emergency medical transport as Ride Safr Care.",
    points: [
      "Designed the rider app, and worked as creative partner on strategy and concepts.",
    ],
  },
  {
    name: "DealerTalk",
    summary: "A private, dealer-only community for UK motor traders.",
    points: [
      "Designed the MVP app: Dealer Pulse, discussion threads, polls and the Dealer Council, all anonymous but verified.",
      "Redesigned the website around one message, real dealer insight with no vendors, and a simple path: apply, verify, join.",
      "Designed the logo and brand, with app icon and symbol-only versions.",
    ],
  },
  {
    name: "MotorCut",
    summary: "A professional car-photo editing app that uses AI to replace backgrounds.",
    points: [
      "Designed the web and mobile apps.",
      "Redesigned the admin panel: user management with filters, a background library with private backgrounds assigned to accounts, and the cut-line tool that guides the AI.",
    ],
  },
  {
    name: "Kawtheron",
    summary: "A marketing and business consultancy based in Riyadh, with a site in English and Arabic. It offers recruitment, business development, corporate training, marketing campaigns and online courses.",
    points: [
      "Designed the bilingual website, which presents its services, its 12 professional courses and its 15+ years of GCC market expertise to professionals, entrepreneurs and organisations.",
      "Designed the mobile app (iOS and Android), which takes people from learning to employment. Learners complete courses, earn verified certificates and apply to matching jobs in one tap, with no CV needed.",
      "Designed separate experiences for three roles in the app: learners (courses, quizzes, certificates, coaching bookings), employers (certificate-first job posts, candidate search by fit score, a hiring pipeline) and HR managers (team training tracking, reports, workshop booking).",
    ],
  },
  {
    name: "Blu-Label",
    summary: "Origin-tracing technology that helps fashion brands track their supply chain and carbon footprint.",
    points: [
      "Designed a field survey app for registering farmers, collecting their details village by village and tracking organic cotton production tasks.",
      "Refreshed the brand identity and guidelines, and designed clothing tags, a dashboard and video ads.",
    ],
  },
  {
    name: "JTM (Joyful Treasures Media)",
    summary: "A family storytelling platform where parents turn their own voices, photos and moments into personalised short videos for their children, called \"Treasures.\"",
    url: "https://joyfultreasuresmedia.com/",
    points: [
      "Designed and built the mobile and web apps: record or upload, pick a Montessori-inspired template, and the app assembles the Treasure.",
      "Designed private family circles, reactions and a weekly \"Treasure of the Week.\"",
      "Created the brand and visual system, plus a landing page with a waitlist.",
    ],
  },
  {
    name: "Transfocus Solutions",
    summary: "An Australian company that makes transport management and logistics software. It serves operators from small fleets to large companies.",
    points: [
      "Designed the web app, a transport management system covering booking, allocations, pricing and invoicing, built for general freight, distribution, interstate, courier, cross-dock, bulk and heavy-haulage operations.",
      "Designed the delivery app, a smartphone proof-of-delivery tool with photo capture and route planning on Google Maps. It works on its own or connects to a company's existing software or ERP.",
      "Designed the WMS (warehouse management) app, which extends the platform from the road into the warehouse.",
    ],
  },
  {
    name: "Maharat.ai",
    summary: "An AI-powered learning platform that helps companies in Saudi Arabia train their teams. Employees get personalised learning plans, AI coaching and career paths built around the skills the local market needs.",
    points: [
      "Designed onboarding for two roles. Company admins set up their team, invite members by CSV or one at a time, and assign courses. Team members build a profile by importing from LinkedIn or uploading a resume, then pick a goal to unlock a personal learning plan.",
      "Designed the AI layer: a coach that answers work questions and recommends the right course, AI summaries of each employee's skills and gaps, a skills profile with self-tests and points, and career paths (for example, from Prompt Engineer to Senior Prompt Engineer).",
      "Designed the course experience (lessons, video player, projects, completion certificates) and a recruiter dashboard with AI-assisted job posts that suggest responsibilities as the recruiter writes.",
    ],
  },
  {
    name: "Engine",
    summary: "A Western-wear clothing brand in Pakistan with men's, women's and kids' ranges.",
    points: [
      "Designed marketing content for the brand, including billboards and campaign banners for its seasonal and sale campaigns.",
    ],
  },
  {
    name: "TGR (Tiger Woods Ventures)",
    summary: "The company behind Tiger Woods's brands, including the TGR Foundation, TGR Design, TGR Live and The Woods.",
    points: [
      "Designed the website for TGR Ventures and its brands.",
      "Redesigned the PopStroke mobile app.",
    ],
  },
  {
    name: "E-commerce and brand websites",
    summary: "I've designed many e-commerce stores and brand websites, mostly on Shopify: V Shield, Floova, Just Oliva, Cozy PetCritter, KAS Fragrances, The Art Neon, Pizza Party Card Deck, Sensica, Paylando, Calma Shoes, So Fetch K9 and Infinitum.",
    points: [
      "Each store gets responsive desktop and mobile layouts and a look that matches the brand, from premium and editorial (KAS Fragrances) to warm and playful (Cozy PetCritter).",
      "The briefs below cover what I did for each one.",
    ],
  },
  {
    name: "V Shield",
    summary: "An online store for industrial safety equipment.",
    points: [
      "Designed the Shopify store around the message \"Safety isn't expensive, it's priceless,\" with product ranges, the brand story and why-choose-us sections.",
      "Designed responsive desktop and mobile layouts.",
    ],
  },
  {
    name: "Floova",
    summary: "A period pain relief brand for people living with painful periods, endometriosis or PCOS.",
    points: [
      "Designed the Shopify store around the promise \"Say goodbye to pain, embrace comfort, go with the Flo,\" with product highlights, social proof and condition-focused content.",
      "Designed responsive desktop and mobile layouts.",
    ],
  },
  {
    name: "Just Oliva",
    summary: "A single-origin olive oil brand.",
    points: [
      "Designed the Shopify store around the story \"One ingredient. One origin. Nothing to hide,\" setting the product against factory-made oils.",
      "Gave it a calm, earthy look to match the brand, with responsive desktop and mobile layouts.",
    ],
  },
  {
    name: "Cozy PetCritter",
    summary: "A pet products store, \"Where comfort meets cuteness.\"",
    points: [
      "Designed the Shopify store with shop-by-pet navigation for cats and dogs, featured collections and promotional banners.",
      "Designed responsive desktop and mobile layouts, with a warm, playful look.",
    ],
  },
  {
    name: "KAS Fragrances",
    summary: "A fragrance brand founded by Kim Steenkamp.",
    points: [
      "Designed the Shopify store with a founder story, signature scent collections and product pages.",
      "Gave it a premium, editorial look, with responsive desktop and mobile layouts.",
    ],
  },
  {
    name: "The Art Neon",
    summary: "A Finnish brand that makes LED neon signs to order.",
    points: [
      "Designed the website, including the online sign builder, where customers type their text, choose font, colour, size, backboard and mounting, and see the preview and price change as they go.",
      "Designed the custom-logo flow, where customers upload artwork and get a free mockup and quote within 24 hours, plus the shop for homes, weddings, events and businesses.",
    ],
  },
  {
    name: "Pizza Party Card Deck",
    summary: "A deck of 46 pizza recipe cards, with an easy homemade dough, three sauces and seasoning blends.",
    points: [
      "Designed the Shopify store, built around the deck's simple idea: shuffle, pick a card, shop and bake.",
      "Organised the recipes into browsable categories and pitched the deck to families cooking together and as a gift.",
    ],
  },
  {
    name: "Sensica",
    summary: "At-home beauty devices for hair removal and skin firming.",
    points: [
      "Designed the website, presenting professional beauty technology for home use across the IPL hair-removal and RF skin-firming product lines.",
      "Explained the technology, such as IPL that reads skin tone before each flash, for shoppers in the US, UK and Europe.",
    ],
  },
  {
    name: "Paylando",
    summary: "A Swedish company that makes cashless payment systems for unmanned machines.",
    points: [
      "Designed the website for its products: payment terminals, vending machine payment systems, EV charger card readers and kits for children's rides.",
      "Wrote and structured the content for operators of vending machines, charging stations and self-service equipment, highlighting contactless payments with Visa, Mastercard, Apple Pay and Google Pay.",
    ],
  },
  {
    name: "Calma Shoes",
    summary: "A women's footwear brand selling leather boots, heels, mules, flats and sandals, handmade in Colombia.",
    points: [
      "Designed the logo and brand identity, reflecting traditional craftsmanship with modern elegance.",
      "Designed the online store, with worldwide shipping and the Calma Cult, its community of women.",
    ],
  },
  {
    name: "So Fetch K9",
    summary: "A professional dog training company in the Raleigh area.",
    points: [
      "Designed the website for its puppy programs, personalised training, enrichment clubs and weekly Adventure Days.",
      "Built the site for dog owners across Wake, Durham, Orange, Chatham and Lee counties.",
    ],
  },
];
