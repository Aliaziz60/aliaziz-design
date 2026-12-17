import { caseStudies } from "./case-studies";

/**
 * Short "Ask my AI" summaries for the client index on /work. Facts only: case-study clients come straight from
 * case-studies.ts; the rest from profile-source-of-truth.md (§ clients by industry, Clutch reviews, brand work).
 * A client with no entry shows an "Ask my AI" prompt instead of a summary. Add a line here when Ali confirms one.
 */
export type ClientBrief = { intro: string; points: string[]; href?: string };

export const STUDY_FOR: Record<string, string> = {
  "Spheron Network": "spheron-network",
  "RevelAi Health": "revelai-health",
  Propchain: "propchain",
  "Beelingo.AI": "beelingo-ai",
  "Betts Recruiting": "betts-connect",
  "Connect AI": "betts-connect",
  "Vault.IQ": "vault-iq",
  "The Dubai Mall (Emaar)": "dubai-mall",
  "Qi Card": "qi-card",
  SeaServ: "seaserv-digital-purser",
  "Digital Purser": "seaserv-digital-purser",
};

export const NOTES: Record<string, ClientBrief> = {
  Voicera: { intro: "Voicera (formerly Elevate AI) is emotional AI for video calls.", points: ["Designed the investor pitch deck.", "Created the brand identity."] },
  Cura4U: { intro: "Cura4U is a one-stop healthcare app.", points: ["Designed the complete mobile application."] },
  "Purser Collective": { intro: "Purser Collective is the group behind Digital Purser: software, training and community for yacht pursers.", points: [] },
  Kawtheron: { intro: "Kawtheron is a business development and marketing agency.", points: ["Designed the website."] },
  Evolusea: { intro: "Evolusea is a calm space to grow: daily wisdom, reflective journaling and AI guidance, shaped around faith.", points: ["Designed the landing page in English, Indonesian and Thai."] },
  "Vea Water": { intro: "Vea Water is a drinking-water brand.", points: ["Designed the logo."] },
  "Clover Care": { intro: "Clover Care is a healthcare product used in emergency departments.", points: ["Designed UI that handles patient acuity in the ED and meets regulatory requirements (Clutch review)."] },
  myPosterService: { intro: "myPosterService is HR compliance software.", points: [] },
  DealerTalk: { intro: "DealerTalk is a private council for motor dealers.", points: ["Designed the logo and brand."] },
  MotorCut: { intro: "MotorCut is a professional car-photo editing app.", points: [] },
  "JTM — Joyful Treasures Media": {
    intro: "JTM makes personalised kids' content, recorded by the people who love them, so parents can trust what their child watches.",
    points: [],
  },
  "Blu-Label": { intro: "Blu-Label tracks carbon emissions for fashion brands.", points: [] },
  Ethizo: { intro: "Ethizo is an electronic health record (EHR) product.", points: ["Designed both sides of the product: the patient experience and the doctor/provider experience."] },
  AppifyTech: { intro: "AppifyTech builds hospital ERP software in the US.", points: [] },
  Safr: { intro: "Safr is a ride-sharing service for women.", points: ["Creative partner on the product: strategy, creative concepts and the details."] },
  "Majid Al Futtaim": {
    intro: "For Majid Al Futtaim I worked on the VOX Cinemas mobile app. Here's what I did:",
    points: [
      "Ran a usability evaluation of the existing app.",
      "Turned the problems I found into solutions, with the design reasoning behind each.",
      "Designed and prototyped the proposed new app.",
    ],
  },
  "KAS Fragrances": { intro: "KAS Fragrances is a fragrance brand founded by Kim Steenkamp.", points: ["Designed the Shopify store: founder story, signature scent collections and product pages, with a premium, editorial look."] },
  Sensica: { intro: "Sensica makes at-home beauty devices for hair removal and skin firming.", points: ["Designed the website for its IPL hair-removal and RF skin-firming lines, for shoppers in the US, UK and Europe."] },
  "Just Oliva": { intro: "Just Oliva is a single-origin olive oil brand.", points: ["Designed the Shopify store around \"One ingredient. One origin. Nothing to hide,\" with a calm, earthy look."] },
  Floova: { intro: "Floova is a period pain relief brand for people living with painful periods, endometriosis or PCOS.", points: ["Designed the Shopify store, with product highlights, social proof and condition-focused content."] },
  "The Art Neon": { intro: "The Art Neon is a Finnish brand that makes LED neon signs to order.", points: ["Designed the website and its sign builder, where the preview and price update as customers choose text, font, colour and size."] },
  "Cozy PetCritter": { intro: "Cozy PetCritter is a pet products store: \"Where comfort meets cuteness.\"", points: ["Designed the Shopify store with shop-by-pet navigation for cats and dogs, and a warm, playful look."] },
  "Calma Shoes": { intro: "Calma Shoes is a women's footwear brand, handmade in Colombia.", points: ["Designed the logo, brand identity and online store."] },
  "V Shield": { intro: "V Shield is an online store for industrial safety equipment.", points: ["Designed the Shopify store, with product ranges, the brand story and responsive layouts."] },
  "Pizza Party Card Deck": { intro: "Pizza Party is a deck of 46 pizza recipe cards.", points: ["Designed the Shopify store around shuffle, pick a card, shop and bake."] },
  Paylando: { intro: "Paylando is a Swedish company that makes cashless payment systems for unmanned machines.", points: ["Designed the website for its payment terminals, vending payment systems and EV charger card readers."] },
  "So Fetch K9": { intro: "So Fetch K9 is a professional dog training company in the Raleigh area.", points: ["Designed the website for its puppy programs, training, enrichment clubs and Adventure Days."] },
  PopStroke: { intro: "PopStroke is a TGR venture (Tiger Woods Ventures): golf-entertainment venues.", points: [] },
  "TS Capital": { intro: "TS Capital (Midas Labs) was a Toptal engagement in fintech.", points: [] },
};

export function clientBrief(name: string): ClientBrief | undefined {
  const slug = STUDY_FOR[name];
  const c = slug && caseStudies.find((s) => s.slug === slug);
  if (c) {
    return {
      intro: `${c.tagline.replace(/\.$/, "")}. I was the ${c.role.split(" · ")[0]}. Here's what I did:`,
      points: c.approach.slice(0, 3),
      href: `/work/${c.slug}/`,
    };
  }
  return NOTES[name];
}
