import { BrandLogo } from "@/components/brand-logo";
import { ClientIndex, type IndexGroup } from "@/components/client-index";
import { clientBrief, clientGroups } from "@/lib/site";

/**
 * Products by industry on /work: rows per industry, a tile per client (logo or wordmark). Hover, focus or tap a
 * tile for a short "Ask my AI" summary of what Ali did there (client-index.tsx). Data is resolved here, on the server.
 */

/** Logos already used on the site (see logo-strip.tsx). [file, width, height, height class] */
export const LOGOS: Record<string, [string, number, number, string]> = {
  "Spheron Network": ["Spheron-001.svg", 90, 36, "h-8"],
  "RevelAi Health": ["color/revelai.webp", 1500, 469, "h-8"],
  Propchain: ["color/propchain.svg", 126, 18, "h-[16px]"],
  "Beelingo.AI": ["color/beelingo.svg", 944, 393, "h-8"],
  "Betts Recruiting": ["color/betts.svg", 125, 40, "h-7"],
  "Connect AI": ["color/connect-ai.svg", 141, 40, "h-8"],
  xiQ: ["color/xiq.svg", 55, 29, "h-7"],
  "The Dubai Mall (Emaar)": ["Logo-03.svg", 90, 36, "h-8"],
  "Majid Al Futtaim": ["color/maf.webp", 452, 92, "h-6"],
  "Qi Card": ["color/qi.webp", 235, 80, "h-8"],
  Ethizo: ["color/ethizo.svg", 216, 60, "h-6"],
  PopStroke: ["color/popstroke.webp", 1473, 692, "h-9"],
  "Locumate.ai": ["color/locumate.png", 246, 43, "h-6"],
  "Address Hotels": ["color/address-hotels.svg", 205, 40, "h-7"],
  "Reel Cinemas": ["color/reel-cinemas.png", 145, 51, "h-8"],
  "King Saud University": ["color/ksu-2.png", 899, 331, "h-9"],
  "TGR (Tiger Woods Ventures)": ["color/tgr.svg", 70, 45, "h-8"],
  "JTM — Joyful Treasures Media": ["color/jtm-2.webp", 546, 171, "h-8"],
  MotorCut: ["color/motorcut.svg", 124, 18, "h-[15px]"],
  Voicera: ["color/voicera.png", 665, 160, "h-7"],
  myPosterService: ["color/mps.svg", 519, 62, "h-[17px]"],
  Cura4U: ["color/cura4u.png", 234, 72, "h-8"],
  "TRC Healthcare": ["color/trc.svg", 304, 60, "h-7"],
  Engine: ["color/engine.png", 754, 160, "h-5"],
  Safr: ["color/safr-2.png", 339, 243, "h-10"],
  "Transfocus Solutions": ["color/transfocus.png", 377, 48, "h-[22px]"],
  SeaServ: ["color/seaserv.svg", 180, 41, "h-7"],
  "Digital Purser": ["color/digital-purser.png", 1213, 143, "h-[20px]"],
  "Purser Collective": ["color/purser-collective.svg", 661, 149, "h-7"],
  DealerTalk: ["color/dealertalk.png", 1088, 160, "h-5"],
  Kawtheron: ["color/kawtheron-2.svg", 915, 291, "h-9"],
  "Vea Water": ["color/veawater.svg", 764, 235, "h-9"],
  Evolusea: ["color/evolusea.svg", 1200, 250, "h-7"],
  "Maharat.ai": ["color/maharat.svg", 714, 191, "h-8"],
  "Vault.IQ": ["color/vaultiq.png", 926, 160, "h-5"],
  "Blu-Label": ["color/blu-label.svg", 457, 457, "h-11"],
  "KAS Fragrances": ["color/kas.svg", 188, 81, "h-10"],
  Sensica: ["color/sensica.svg", 319, 75, "h-6"],
  "Just Oliva": ["color/just-oliva.svg", 406, 65, "h-5"],
  "Cozy PetCritter": ["color/cozy-petcritter.svg", 362, 88, "h-8"],
  "V Shield": ["color/v-shield.svg", 120, 107, "h-10"],
  Paylando: ["color/paylando.svg", 770, 188, "h-7"],
  Infinitum: ["color/infinitum.svg", 612, 108, "h-6"],
  "The Art Neon": ["color/the-art-neon.png", 400, 398, "h-11"],
  "Pizza Party Card Deck": ["color/pizza-party.png", 500, 362, "h-10"],
  "Calma Shoes": ["color/calma-shoes.svg", 560, 208, "h-9"],
  "So Fetch K9": ["color/so-fetch-k9.svg", 1000, 284, "h-8"],
};

export function ClientIndustries() {
  const groups: IndexGroup[] = clientGroups.map((g) => ({
    group: g.group,
    clients: g.names.map((name) => {
      const l = LOGOS[name];
      return {
        name,
        brief: clientBrief(name) ?? null,
        mark: l ? (
          <BrandLogo src={`/legacy/${l[0]}`} alt="" width={l[1]} height={l[2]} className={`${l[3]} w-auto max-w-[86%] object-contain max-sm:scale-[0.9]`} />
        ) : null,
      };
    }),
  }));
  return <ClientIndex groups={groups} />;
}
