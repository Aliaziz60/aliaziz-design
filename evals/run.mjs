// Runs the chat eval set against a running site: BASE_URL=http://localhost:3000 npm run evals
// Each case costs one Haiku 5.5 call (fractions of a cent with caching).
import fs from "node:fs";
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const cases = JSON.parse(fs.readFileSync(new URL("./cases.json", import.meta.url)));
const IDK = /don't know|do not know|not sure|isn't (in|on)|not (listed|mentioned|available)|email|book a call|hello@aliaziz/i;
let pass = 0;
for (const c of cases) {
  const res = await fetch(`${BASE}/api/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Real-IP": `eval-${Math.random()}` },
    body: JSON.stringify({ messages: [{ role: "user", content: c.q }] }),
  });
  const text = await res.text();
  const fails = [];
  for (const m of c.must ?? []) if (!text.toLowerCase().includes(m.toLowerCase())) fails.push(`missing "${m}"`);
  for (const m of c.mustNot ?? []) if (text.includes(m)) fails.push(`contains "${m}"`);
  if (c.idk && !IDK.test(text)) fails.push("did not admit uncertainty");
  if (!res.ok) fails.push(`HTTP ${res.status}`);
  if (fails.length) console.log(`✗ ${c.q}\n   ${fails.join("; ")}\n   → ${text.slice(0, 220).replace(/\n/g, " ")}`);
  else { pass++; console.log(`✓ ${c.q}`); }
}
console.log(`\n${pass}/${cases.length} passed`);
process.exit(pass === cases.length ? 0 : 1);
