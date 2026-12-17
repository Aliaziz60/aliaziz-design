import type { Metadata } from "next";
import { Suspense } from "react";
import { ManageBooking } from "@/components/manage-booking";
import { Container } from "@/components/ui";

export const instant = false; // per-request (private link)
export const metadata: Metadata = { title: "Your booking", robots: { index: false, follow: false } };

export default function ManagePage() {
  return (
    <Container className="max-w-2xl pt-16 pb-8">
      <Suspense fallback={<div className="h-48 animate-pulse rounded-[var(--radius)] bg-surface" />}>
        <ManageBooking />
      </Suspense>
    </Container>
  );
}
