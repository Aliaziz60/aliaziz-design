"use client";

import { useSearchParams } from "next/navigation";
import { Booker } from "./booker";

/** Reads ?type= so links can open a specific call (e.g. /book/?type=portfolio). */
export function BookerWithType() {
  const q = useSearchParams();
  return <Booker initialType={q.get("type") ?? undefined} reschedule={q.get("reschedule") ?? undefined} />;
}
