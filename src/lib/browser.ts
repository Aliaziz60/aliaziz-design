// Helpers that also work on plain-HTTP origins (e.g. a LAN review link like http://10.x.x.x:3007).
// Browsers only expose navigator.clipboard on HTTPS or localhost.

/** Copies text; uses a hidden textarea when the Clipboard API isn't available. Resolves false if both fail. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
