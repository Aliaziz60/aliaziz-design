import { createHash } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { db } from "@/lib/db";
import { contentVersion } from "@/lib/content";
import { notesStamp } from "@/lib/assistant-notes";
import { buildKnowledge, SYSTEM_PROMPT } from "@/lib/knowledge";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const MODEL = "claude-haiku-5-5";
// Haiku 5.5 list prices per token (prompt ≤100K tokens): $0.10 in / $0.50 out per MTok; cache reads 0.1x, 1-hour cache writes 2x.
const PRICE = { in: 0.1 / 1e6, out: 0.5 / 1e6, cacheRead: 0.01 / 1e6, cacheWrite: 0.2 / 1e6 };
// Opening questions with the same wording share one stored answer (no AI call) for a week, or until the site content changes.
const ANSWER_TTL_MS = 7 * 86_400_000;
const HISTORY = 6; // only the last few turns go to the model
const DAILY_CAP_USD = Number(process.env.CHAT_DAILY_CAP_USD ?? 2);

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .min(1)
    .max(12),
});

let client: Anthropic | null = null;
let knowledge: string | null = null;
let knowledgeVersion = "";
let knowledgeHash = "";

/** "What are your rates??" and "what are your rates" share a key; tied to the current site content. */
const cacheKey = (q: string) =>
  createHash("sha256")
    .update(`${knowledgeHash}|${q.toLowerCase().replace(/[^a-z0-9$ ]+/g, " ").replace(/\s+/g, " ").trim()}`)
    .digest("hex");

const today = () => new Date().toISOString().slice(0, 10);

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "The assistant isn't configured yet." }, { status: 503 });
  }
  const ip = clientIp(req);
  const minute = rateLimit(`chat:m:${ip}`, 8, 60_000);
  const day = rateLimit(`chat:d:${ip}`, 60, 86_400_000);
  if (!minute.ok || !day.ok) {
    return Response.json({ error: "You're sending questions quickly — please wait a moment." }, { status: 429 });
  }

  const usage = db.prepare("SELECT cost_usd FROM usage_daily WHERE day = ?").get(today()) as { cost_usd: number } | undefined;
  if ((usage?.cost_usd ?? 0) >= DAILY_CAP_USD) {
    return Response.json({ error: "The assistant has reached today's limit." }, { status: 503 });
  }

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });

  // Conversation must start with a user turn and alternate; drop anything malformed.
  const msgs = parsed.data.messages.filter((m) => m.content.trim()).slice(-HISTORY);
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return Response.json({ error: "Invalid request." }, { status: 400 });
  const question = msgs[msgs.length - 1].content.slice(0, 600);

  // Rebuilt after an admin content save; the new hash also retires cached answers built on old facts.
  // Also rebuilt when the daily review adds or changes an assistant note.
  const version = `${contentVersion()}|${notesStamp()}`;
  if (!knowledge || knowledgeVersion !== version) {
    knowledgeVersion = version;
    knowledge = buildKnowledge();
    knowledgeHash = createHash("sha256").update(SYSTEM_PROMPT + knowledge).digest("hex").slice(0, 16);
  }

  // A fresh conversation asking something already answered: reuse that answer, no AI call, no cost.
  const key = msgs.length === 1 ? cacheKey(question) : null;
  if (key) {
    const hit = db.prepare("SELECT answer FROM answer_cache WHERE key = ? AND created_at > ?").get(key, Date.now() - ANSWER_TTL_MS) as
      | { answer: string }
      | undefined;
    if (hit) {
      db.prepare("UPDATE answer_cache SET hits = hits + 1 WHERE key = ?").run(key);
      return new Response(hit.answer, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Answer-Cache": "hit" } });
    }
  }

  client ??= new Anthropic();

  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: 500, // answers are ~80 words; this is a safety ceiling
    output_config: { effort: "low" },
    system: [
      { type: "text", text: SYSTEM_PROMPT },
      // Stable, large block → cached; every visitor's request reuses it.
      { type: "text", text: `<knowledge>\n${knowledge}\n</knowledge>`, cache_control: { type: "ephemeral", ttl: "1h" } },
    ],
    messages: msgs.map((m) => ({ role: m.role, content: m.content })),
  });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let answer = "";
      try {
        for await (const ev of stream) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
            answer += ev.delta.text;
            controller.enqueue(encoder.encode(ev.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          const msg = "\n\nI can't help with that one — ask me about my work, skills or availability.";
          answer += msg;
          controller.enqueue(encoder.encode(msg));
        }
        if (key && final.stop_reason === "end_turn" && answer.trim()) {
          db.prepare("INSERT OR REPLACE INTO answer_cache (key, answer, created_at) VALUES (?, ?, ?)").run(key, answer, Date.now());
        }
        const u = final.usage;
        const cost =
          u.input_tokens * PRICE.in +
          u.output_tokens * PRICE.out +
          (u.cache_read_input_tokens ?? 0) * PRICE.cacheRead +
          (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite;
        db.prepare(
          "INSERT INTO usage_daily (day, cost_usd, requests) VALUES (?, ?, 1) ON CONFLICT(day) DO UPDATE SET cost_usd = cost_usd + excluded.cost_usd, requests = requests + 1",
        ).run(today(), cost);
        // Anonymous log: the question and answer only — no IP, no identifiers.
        db.prepare(
          "INSERT INTO chat_log (question, answer, input_tokens, output_tokens, cache_read_tokens, stop_reason) VALUES (?, ?, ?, ?, ?, ?)",
        ).run(question, answer, u.input_tokens, u.output_tokens, u.cache_read_input_tokens ?? 0, final.stop_reason);
      } catch (err) {
        let msg = "Sorry — the assistant hit an error.";
        if (err instanceof Anthropic.RateLimitError) msg = "The assistant is busy right now — please try again in a minute.";
        else if (err instanceof Anthropic.APIError) console.error("chat api error", err.status, err.message);
        else console.error("chat error", err);
        controller.enqueue(encoder.encode(answer ? `\n\n${msg}` : msg));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
