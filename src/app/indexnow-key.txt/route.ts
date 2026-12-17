import { connection } from "next/server";
import { getSetting } from "@/lib/settings";

// IndexNow ownership file (the key is created in Admin → Settings).
export async function GET() {
  await connection();
  const key = getSetting("indexnow", { key: "" }).key;
  return key ? new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8" } }) : new Response("Not found", { status: 404 });
}
