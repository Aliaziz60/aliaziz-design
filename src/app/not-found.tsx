import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button, Container, Eyebrow } from "@/components/ui";
import { caseStudies, nav, plain, profile } from "@/lib/site";

// Any URL that doesn't exist (and notFound() calls). Keeps the site header and footer so visitors can find their way back.
export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const picks = caseStudies.slice(0, 3);
  return (
    <>
      <SiteHeader nav={plain(nav)} profile={plain(profile)} />
      <main id="main">
        <Container className="pt-16 pb-20">
          <div className="mx-auto max-w-2xl">
            <Eyebrow>404</Eyebrow>
            <h1 className="mt-6 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">This page doesn&apos;t exist.</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              The link may be old, or the page has moved. Here&apos;s where most people are heading:
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/work/">See my work</Button>
              <Button href={profile.bookCall} variant="ghost">
                Book a 15-min call
              </Button>
            </div>
            <ul className="mt-12 space-y-3 border-t border-line pt-6 text-sm">
              {picks.map((c) => (
                <li key={c.slug}>
                  <Link href={`/work/${c.slug}/`} className="font-medium text-ink underline underline-offset-4">
                    {c.name} case study
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/" className="font-medium text-ink underline underline-offset-4">
                  Home page
                </Link>
              </li>
            </ul>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
