import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatWidget } from "@/components/chat-widget";
import { TrackingTags } from "@/components/tracking-tags";
import { AttributionCapture } from "@/components/attribution";
import { caseStudies, nav, plain, profile, SITE_DESCRIPTION as description, sortedPosts } from "@/lib/site";

/** The public site: header, footer, the AI chat and the Person JSON-LD. (/admin has its own layout.) */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Readable names for links in AI answers (shown instead of raw paths, and as buttons).
  const chatLinkLabels: Record<string, string> = {
    "/work/": "See all work",
    "/hire/": "Hire me",
    "/about/": "About me",
    "/blog/": "Read my writing",
    "/contact/": "Contact me",
    "/ali-aziz-resume.pdf": "Download résumé",
    [profile.bookCall]: "Book a 15-min call",
    ...Object.fromEntries(caseStudies.map((c) => [`/work/${c.slug}/`, `${c.name} case study`])),
    ...Object.fromEntries(sortedPosts.map((p) => [`/blog/${p.slug}/`, `Read: ${p.title.split(/[:—?]/)[0].trim()}`])),
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${profile.site}/#person`,
        name: profile.name,
        jobTitle: profile.title,
        description,
        url: profile.site,
        image: {
          "@type": "ImageObject",
          url: `${profile.site}/og/portrait.png`,
          width: 800,
          height: 800,
          caption: `${profile.name}, ${profile.title}`,
        },
        email: `mailto:${profile.email}`,
        address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
        alumniOf: [
          { "@type": "CollegeOrUniversity", name: "University of the Punjab" },
          { "@type": "CollegeOrUniversity", name: "National College of Arts, Lahore" },
        ],
        knowsAbout: [
          "AI product design", "Design engineering", "Agentic UX", "Conversational AI", "LLM evals",
          "Design systems", "B2B SaaS", "HealthTech", "EdTech", "Fintech", "Next.js", "Flutter",
        ],
        worksFor: { "@id": `${profile.site}/#dot2shape` },
        sameAs: Object.values(profile.socials),
      },
      {
        "@type": "Organization",
        "@id": `${profile.site}/#dot2shape`,
        name: profile.studio.name,
        founder: { "@id": `${profile.site}/#person` },
        description: profile.studio.tagline,
      },
    ],
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <SiteHeader nav={plain(nav)} profile={plain(profile)} />
      <main id="main">{children}</main>
      <SiteFooter />
      <ChatWidget labels={chatLinkLabels} calendly={profile.bookCall} />
      <TrackingTags />
      <AttributionCapture />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
