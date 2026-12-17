"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { bookingById, saveBookingSettings, type BookingSettings } from "@/lib/booking";
import { cancelBooking } from "@/lib/booking-service";
import { checkExtraCalendars, disconnectGoogle, saveExtraCalendars, saveGoogleClient } from "@/lib/google-calendar";

type R = { ok: boolean; message: string };

export async function saveBookingSettingsAction(json: string): Promise<R> {
  await requireAdminAction();
  try {
    saveBookingSettings(JSON.parse(json) as BookingSettings);
  } catch {
    return { ok: false, message: "Couldn't read the form." };
  }
  audit("settings", "Bookings", "Booking settings saved");
  revalidatePath("/admin/bookings/");
  return { ok: true, message: "Saved. The booking page uses it straight away." };
}

export async function saveGoogleClientAction(clientId: string, clientSecret: string): Promise<R> {
  await requireAdminAction();
  if (!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(clientId.trim())) return { ok: false, message: "That doesn't look like a Google OAuth client ID (it ends in .apps.googleusercontent.com)." };
  saveGoogleClient(clientId, clientSecret);
  audit("settings", "Google Calendar", "OAuth client saved");
  revalidatePath("/admin/bookings/");
  return { ok: true, message: "Saved. Now click Connect Google Calendar." };
}

export async function disconnectGoogleAction(): Promise<R> {
  await requireAdminAction();
  disconnectGoogle();
  audit("settings", "Google Calendar", "Disconnected");
  revalidatePath("/admin/bookings/");
  return { ok: true, message: "Disconnected." };
}

export async function cancelBookingAction(id: number): Promise<R> {
  await requireAdminAction();
  const b = bookingById(id);
  if (!b) return { ok: false, message: "Not found." };
  await cancelBooking(b, "host");
  audit("save", `Booking · ${b.name}`, `Cancelled ${b.type_name} on ${b.start_utc}`);
  revalidatePath("/admin/bookings/");
  return { ok: true, message: "Cancelled. The guest has been told." };
}

export async function saveExtraCalendarsAction(raw: string): Promise<R> {
  await requireAdminAction();
  saveExtraCalendars(raw.split(/[\s,]+/).filter(Boolean));
  audit("settings", "Google Calendar", "Extra busy calendars saved");
  revalidatePath("/admin/bookings/");
  try {
    const r = await checkExtraCalendars();
    const bad = r.filter((x) => !x.ok);
    if (!r.length) return { ok: true, message: "Saved." };
    return bad.length ? { ok: false, message: `Saved, but ${bad.map((b) => `${b.id}: ${b.error}`).join("; ")}.` } : { ok: true, message: `Saved. Busy times from ${r.map((x) => x.id).join(", ")} are now skipped.` };
  } catch (e) {
    return { ok: false, message: `Saved, but couldn't check: ${e instanceof Error ? e.message : "error"}` };
  }
}
