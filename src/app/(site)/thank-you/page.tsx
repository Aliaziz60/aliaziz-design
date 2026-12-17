import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Container, Eyebrow } from "@/components/ui";
import { Steps, ThankYouSteps } from "@/components/thank-you-steps";
import { profile } from "@/lib/site";

// Dedicated confirmation page after the contact form. Its URL is the conversion goal for ads (GA4 / Google Ads / LinkedIn).
// Not indexed and not in the sitemap. The URL carries only the enquiry type, never personal details.
export const metadata: Metadata = {
  title: "Thank you",
  description: "Your message to Ali Aziz has been received.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/thank-you/" },
};

export default function ThankYouPage() {
  return (
    <Container className="pt-16 pb-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ali-avatar.webp" alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
          <Eyebrow>Message received</Eyebrow>
        </div>
        <h1 className="mt-6 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">Thanks, I&apos;ve got your message.</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          It came straight to my inbox, and I read every one myself. A confirmation is on its way to your email too (check spam if it isn&apos;t there in a few minutes).
        </p>

        <Suspense fallback={<Steps type={null} calendly={profile.bookCall} />}>
          <ThankYouSteps calendly={profile.bookCall} />
        </Suspense>

        <p className="mt-12 border-t border-line pt-6 text-sm text-muted">
          Prefer email? Write to{" "}
          <a href={`mailto:${profile.email}`} className="font-medium text-ink underline underline-offset-4">
            {profile.email}
          </a>
          . Or keep exploring my <Link href="/work/" className="font-medium text-ink underline underline-offset-4">case studies</Link>.
        </p>
      </div>
    </Container>
  );
}
