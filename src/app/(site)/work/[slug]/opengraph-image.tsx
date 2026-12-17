import { ImageResponse } from "next/og";
import { caseStudies, getCaseStudy, profile } from "@/lib/site";

// Share image per case study: the study's accent colour, its name, one-line pitch and Ali's role.
export const alt = "Case study by Ali Aziz";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCaseStudy(slug);
  const accent = c?.accent ?? "#2f5bea";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0b0b0c", fontFamily: "sans-serif", position: "relative" }}>
        <div style={{ position: "absolute", top: -260, right: -200, width: 760, height: 760, borderRadius: 999, background: accent, opacity: 0.55, filter: "blur(120px)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", width: "100%" }}>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 600, color: "rgba(255,255,255,0.75)", letterSpacing: 2 }}>CASE STUDY</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, color: "#fff", lineHeight: 1 }}>{c?.name ?? profile.name}</div>
            {c?.tagline && <div style={{ marginTop: 22, fontSize: 36, color: "rgba(255,255,255,0.85)", lineHeight: 1.25, maxWidth: 900 }}>{c.tagline}</div>}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#fff" }}>
            <div style={{ display: "flex", fontWeight: 600 }}>{c?.role}</div>
            <div style={{ display: "flex", color: "rgba(255,255,255,0.7)" }}>{profile.name} · aliaziz.design</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
