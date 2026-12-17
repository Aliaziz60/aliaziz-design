import type { Metadata } from "next";
import { Suspense } from "react";
import { BookerIntro } from "@/components/booker";
import { BookerWithType } from "@/components/booker-with-type";
import { Container, Eyebrow } from "@/components/ui";
import { withOg } from "@/lib/meta";
import { profile } from "@/lib/site";

export const metadata: Metadata = withOg({
  title: "Book a Call with Ali Aziz",
  description: "Pick a time for a 15-minute intro, a 30-minute role or project call, or a 45-minute portfolio walkthrough. Google Meet, invite by email.",
  alternates: { canonical: "/book/" },
});

export default function BookPage() {
  return (
    <Container className="pt-16 pb-8">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <Eyebrow>Book a call</Eyebrow>
          <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">Pick a time that suits you.</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">A short call about a full-time role, a contract or an AI product. You&apos;ll get a calendar invite with a Google Meet link straight away.</p>
          <div className="mt-8">
            <BookerIntro />
          </div>
          <p className="mt-8 text-sm text-muted">
            {profile.hours}. Prefer writing?{" "}
            <a href="/contact/" className="font-medium text-ink underline underline-offset-2">
              Send a message
            </a>{" "}
            and I&apos;ll reply within one working day.
          </p>
        </div>
        <Suspense fallback={<div className="h-80 animate-pulse rounded-[var(--radius)] bg-surface" />}>
          <BookerWithType />
        </Suspense>
      </div>
    </Container>
  );
}
