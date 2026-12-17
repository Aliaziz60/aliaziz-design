import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingThanks } from "@/components/booking-thanks";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "You're booked", robots: { index: false, follow: false } };

export default function BookingThanksPage() {
  return (
    <Container className="max-w-3xl pt-16 pb-8">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-[var(--radius)] bg-surface" />}>
        <BookingThanks />
      </Suspense>
    </Container>
  );
}
