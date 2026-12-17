import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/lib/site";

// Default share image (LinkedIn, Slack, WhatsApp, X) for every page without its own.
export const alt = `${profile.name} — ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const photo = await readFile(path.join(process.cwd(), "public/og/portrait.png"));
  const src = `data:image/png;base64,${photo.toString("base64")}`;
  const logo = await readFile(path.join(process.cwd(), "public/legacy/Aliaziz-Logo.svg"));
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f6f6f4", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 60px 72px", width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#0a0a0a" }}>
            <div style={{ display: "flex", background: "#2f5bea", color: "#fff", borderRadius: 999, padding: "8px 20px", fontWeight: 700 }}>Top 3% · Toptal</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
              {profile.clutch.rating}
              <svg width="22" height="22" viewBox="0 0 24 24">
                <path fill="#ef4335" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
              </svg>
              · {profile.clutch.reviews} Clutch reviews
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <img src={logoSrc} alt={profile.name} width={192} height={32} style={{ width: 192, height: 32 }} />
            <div style={{ marginTop: 22, fontSize: 68, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2.5, color: "#0a0a0a" }}>
              AI-Native Product Designer & Design Engineer
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#0a0a0a" }}>
            <div style={{ display: "flex", width: 12, height: 12, borderRadius: 999, background: "#16a34a" }} />
            <div style={{ display: "flex", fontWeight: 600 }}>Open to select roles & projects</div>
            <div style={{ display: "flex", color: "#5f5f5f" }}>· aliaziz.design</div>
          </div>
        </div>
        <div style={{ display: "flex", flex: 1, padding: "40px 40px 40px 0" }}>
          <img src={src} alt="" width={400} height={550} style={{ width: 400, height: 550, objectFit: "cover", borderRadius: 32 }} />
        </div>
      </div>
    ),
    size,
  );
}
