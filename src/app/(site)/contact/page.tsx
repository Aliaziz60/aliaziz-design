import type { Metadata } from "next";
import { withOg } from "@/lib/meta";
import { ContactForm } from "@/components/contact-form";
import { Button, Container, Eyebrow } from "@/components/ui";
import { profile } from "@/lib/site";

export const metadata: Metadata = withOg({
  title: "Contact: Full-Time Roles, Contracts & AI Projects",
  description: "Get in touch with Ali Aziz about a full-time remote role, a contract or an AI product design project.",
  alternates: { canonical: "/contact/" },
});

export default function ContactPage() {
  return (
    <Container className="pt-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Eyebrow>Contact</Eyebrow>
          <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">Let&apos;s talk.</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">Tell me about the role or the product. I reply within one working day.</p>
          <dl className="mt-8 space-y-4 text-sm">
            <div>
              <dt className="font-semibold text-ink">Email</dt>
              <dd>
                <a href={`mailto:${profile.email}`} className="inline-block py-2 text-brand hover:underline">
                  {profile.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Hours</dt>
              <dd className="text-muted">{profile.hours}</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Rates</dt>
              <dd className="text-muted">{profile.rate}</dd>
            </div>
          </dl>
          <div className="mt-8">
            <Button href={profile.bookCall} variant="ink">
              Or book a 1:1 call
            </Button>
          </div>
        </div>
        <ContactForm />
      </div>
    </Container>
  );
}
