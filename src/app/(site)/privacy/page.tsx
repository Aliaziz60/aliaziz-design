import type { Metadata } from "next";
import { Container, Eyebrow } from "@/components/ui";
import { withOg } from "@/lib/meta";
import { profile } from "@/lib/site";

export const metadata: Metadata = withOg({
  title: "Privacy",
  description: "What aliaziz.design collects from forms, bookings, the AI chat and analytics, why, how long it is kept and who it is shared with.",
  alternates: { canonical: "/privacy/" },
});

const h2 = "mt-10 text-xl font-bold tracking-tight text-ink";
const p = "mt-3 leading-relaxed text-text";

export default function PrivacyPage() {
  return (
    <Container className="max-w-3xl pt-16 pb-8">
      <Eyebrow>Privacy</Eyebrow>
      <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">Privacy</h1>
      <p className="mt-4 text-sm text-muted">Last updated 16 December 2026</p>
      <p className={p}>
        This is my personal website. I ({profile.name}) am responsible for it. I only collect what I need to reply to you, run calls and improve the site, and I never sell it.
      </p>

      <h2 className={h2}>When you send a message or book a call</h2>
      <p className={p}>
        I keep the details you type (name, email, company, your message or call notes), the time you booked, your time zone, the page you came from and a one-way hash of your IP address (used to stop spam, not to identify you). It is stored on my own server and copied to my private CRM so I can follow up. I use it only to reply, run the call and keep a record of our conversation.
      </p>
      <p className={p}>
        For a booked call, Google Calendar sends you the invite and Google Meet link, so your name and email are shared with Google for that event. You get a link to reschedule or cancel in your confirmation email.
      </p>

      <h2 className={h2}>Google Calendar</h2>
      <p className={p}>
        The booking page is connected to my own Google calendars. It only checks when I am busy (free/busy times, not event details) and creates an event with a Meet link in my calendar when you book. It does not access your Google account or any of your Google data. Google data it reads is used only to show open times and is not shared, sold or used for advertising, in line with the Google API Services User Data Policy, including its Limited Use requirements.
      </p>

      <h2 className={h2}>The AI assistant</h2>
      <p className={p}>
        Questions you ask “Ask my AI” are sent to Anthropic (Claude) to write the answer. I keep an anonymous log of questions and answers, with no IP address or other identifiers, to improve the answers. Please don&apos;t share anything sensitive in the chat.
      </p>

      <h2 className={h2}>Analytics and cookies</h2>
      <p className={p}>
        Analytics tags (such as Google Analytics) load only if you click Accept in the cookie banner. They tell me which pages and case studies people read. If you click Decline, none are loaded. Your choice is saved in your browser and you can reset it by clearing this site&apos;s data.
      </p>

      <h2 className={h2}>How long I keep it</h2>
      <p className={p}>Messages and bookings are kept while they are useful for our conversation or work together. Ask me and I will delete yours.</p>

      <h2 className={h2}>Your choices</h2>
      <p className={p}>
        You can ask to see, correct or delete what I hold about you at{" "}
        <a href={`mailto:${profile.email}`} className="font-medium text-ink underline underline-offset-2">
          {profile.email}
        </a>
        . I reply within one working day.
      </p>
    </Container>
  );
}
