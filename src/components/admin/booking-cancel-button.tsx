"use client";

import { useState, useTransition } from "react";
import { cancelBookingAction } from "@/app/admin/(panel)/bookings/actions";

export function BookingCancelButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  return (
    <span>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm("Cancel this call? The guest gets an email.")) start(async () => setMsg((await cancelBookingAction(id)).message));
        }}
        className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
      >
        {pending ? "Cancelling…" : "Cancel"}
      </button>
      {msg && <span className="block text-[11px] text-muted">{msg}</span>}
    </span>
  );
}
