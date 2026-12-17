import type { MetadataRoute } from "next";
import { profile } from "@/lib/site";

// Web app manifest: name, icons and colours for "Add to Home Screen" on Android.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.name} — ${profile.title}`,
    short_name: profile.name,
    description: profile.oneLiner,
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#0b0b0c",
    icons: [
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
