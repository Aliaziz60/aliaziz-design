#!/usr/bin/env node
// Sets the /admin password: writes ADMIN_PASSWORD_HASH (scrypt) and ADMIN_SESSION_SECRET into an env file.
// The password itself is never stored or printed.
//
//   On the VPS:  cd /var/www/aliaziz-design && node repo/scripts/admin-password.mjs .env && pm2 reload aliaziz-design --update-env
//   Locally:     node scripts/admin-password.mjs .env.local   (then restart `next dev`)
//
// Changing the password also signs out every open admin session (new session secret).
// Non-interactive: pipe the password on stdin (it is read once, not echoed).
import crypto from "node:crypto";
import fs from "node:fs";
import readline from "node:readline";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/admin-password.mjs <env file>");
  process.exit(1);
}

function ask(prompt) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => { if (s.includes(prompt)) rl.output.write(prompt); };
    rl.question(prompt, (a) => { rl.close(); process.stdout.write("\n"); resolve(a); });
  });
}

async function readPassword() {
  if (!process.stdin.isTTY) {
    const chunks = [];
    for await (const c of process.stdin) chunks.push(c);
    return Buffer.concat(chunks).toString("utf8").replace(/\r?\n$/, "");
  }
  const a = await ask("New admin password: ");
  const b = await ask("Type it again: ");
  if (a !== b) { console.error("The two entries don't match. Nothing changed."); process.exit(1); }
  return a;
}

const password = await readPassword();
if (password.length < 12) { console.error("Use at least 12 characters. Nothing changed."); process.exit(1); }

const N = 16384;
const salt = crypto.randomBytes(16);
const hash = crypto.scryptSync(password, salt, 32, { N, maxmem: 64 * 1024 * 1024 });
const lines = {
  ADMIN_PASSWORD_HASH: `scrypt:${N}:${salt.toString("base64")}:${hash.toString("base64")}`,
  ADMIN_SESSION_SECRET: crypto.randomBytes(32).toString("base64url"),
};

let env = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
for (const [k, v] of Object.entries(lines)) {
  const re = new RegExp(`^${k}=.*$`, "m");
  env = re.test(env) ? env.replace(re, `${k}=${v}`) : `${env.replace(/\n?$/, "\n")}${k}=${v}\n`;
}
fs.writeFileSync(file, env, { mode: 0o600 });
console.log(`Admin password set in ${file}. Restart the app to use it.`);
