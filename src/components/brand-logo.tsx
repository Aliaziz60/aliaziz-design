import Image from "next/image";

// Dark-mode copies in /public/legacy/on-dark: only the black / near-black parts are lightened, brand colours stay.
// Generated from the originals (see GO-LIVE-CHECKLIST.md › logos). Add a file here when you add a dark copy.
const DARK = new Set([
  "/legacy/color/beelingo.svg", "/legacy/color/betts.svg", "/legacy/color/connect-ai.svg",
  "/legacy/color/locumate.png", "/legacy/color/address-hotels.svg", "/legacy/color/reel-cinemas.png", "/legacy/color/ksu-2.png",
  "/legacy/color/tgr.svg", "/legacy/color/voicera.png", "/legacy/color/mps.svg", "/legacy/color/cura4u.png",
  "/legacy/color/trc.svg", "/legacy/color/engine.png", "/legacy/color/safr-2.png", "/legacy/color/transfocus.png", "/legacy/color/seaserv.svg",
  "/legacy/color/digital-purser.png", "/legacy/color/purser-collective.svg", "/legacy/color/dealertalk.png", "/legacy/color/kawtheron-2.svg",
  "/legacy/color/veawater.svg", "/legacy/color/evolusea.svg", "/legacy/color/maharat.svg", "/legacy/color/vaultiq.png", "/legacy/color/blu-label.svg", "/legacy/color/jtm-2.webp", "/legacy/color/motorcut.svg", "/legacy/color/emaar.svg", "/legacy/color/ethizo.svg",
  "/legacy/color/heard.svg", "/legacy/color/letribe.svg", "/legacy/color/maf.webp", "/legacy/color/popstroke.webp",
  "/legacy/color/propchain.svg", "/legacy/color/qi.webp", "/legacy/color/revelai.webp", "/legacy/color/twoowls.svg",
  "/legacy/color/woods.webp", "/legacy/color/kas.svg", "/legacy/color/sensica.svg", "/legacy/color/just-oliva.svg", "/legacy/color/cozy-petcritter.svg",
  "/legacy/color/v-shield.svg", "/legacy/color/paylando.svg", "/legacy/color/infinitum.svg", "/legacy/color/calma-shoes.svg", "/legacy/color/so-fetch-k9.svg", "/legacy/color/xiq.svg", "/legacy/Logo-03.svg", "/legacy/Spheron-001.svg",
  "/legacy/Clutch-Logo-1.webp", "/legacy/Linkedin-Logo.png",
]);

type Props = { src: string; alt: string; width: number; height: number; className?: string; priority?: boolean };

/** A client/brand logo in full colour that swaps to its dark-mode copy with the theme (CSS only, no flash). */
export function BrandLogo({ src, alt, width, height, className = "", priority }: Props) {
  if (!DARK.has(src)) return <Image src={src} alt={alt} width={width} height={height} className={className} priority={priority} />;
  return (
    <>
      <Image src={src} alt={alt} width={width} height={height} className={`logo-light ${className}`} priority={priority} />
      <Image src={src.replace("/legacy/", "/legacy/on-dark/")} alt={alt} width={width} height={height} className={`logo-dark ${className}`} priority={priority} />
    </>
  );
}
