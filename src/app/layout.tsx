import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { profile, SITE_DESCRIPTION as description } from "@/lib/site";


// Gilroy is the brand font. Until a webfont licence is confirmed we use Outfit,
// the closest free match. To switch: load Gilroy with next/font/local and keep variable "--font-display".
const display = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});


export function generateMetadata(): Metadata {
  return {
  metadataBase: new URL(profile.site),
  title: {
    default: `${profile.name} — ${profile.title}`,
    template: `%s · ${profile.name}`,
  },
  description,
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: `${profile.name} — ${profile.title}`,
    description,
    url: "/",
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", site: "@aliazizai", creator: "@aliazizai" },
  icons: { icon: "/legacy/Fav-Icon.svg?v=2", apple: { url: "/apple-icon.png", sizes: "180x180", type: "image/png" } },
  alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } },
  verification: { other: { "msvalidate.01": "CA95945737FC5D84B30FBEC7EFE23F46" } }, // Bing Webmaster Tools
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
  viewportFit: "cover", // lets the mobile chat dock sit above the iPhone home indicator (safe-area insets)
};


const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={display.variable} suppressHydrationWarning>
      <head>
        {/* Sets the theme before first paint: saved choice, else the system setting (no flash) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-bg">
        {children}
      </body>
    </html>
  );
}
