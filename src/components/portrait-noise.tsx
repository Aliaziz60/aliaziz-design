"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

// Light mode: dark grains on white. Dark mode: a separate light-grain version (portrait-on-dark.webp, stippled from the
// original photo, so light dots = light skin) — inverting the dark-grain image read as a photo negative.
const SRC = { light: "/portrait/portrait-noise.webp", dark: "/portrait/portrait-on-dark.webp" };
const ALPHA = 235; // same opacity as the grains in the image, so starting/stopping the effect doesn't flash

// Grain → blue ramp (ABGR, little-endian), so displaced grains tint gradually instead of switching colour.
const STEPS = 12;
function ramp(from: [number, number, number], to: [number, number, number]) {
  const out = new Uint32Array(STEPS);
  for (let i = 0; i < STEPS; i++) {
    const t = i / (STEPS - 1);
    const [r, g, b] = from.map((f, j) => Math.round(f + (to[j] - f) * t));
    out[i] = ((ALPHA << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }
  return out;
}
const RAMPS = { light: ramp([0x11, 0x11, 0x11], [0x2f, 0x5b, 0xea]), dark: ramp([0xec, 0xec, 0xee], [0x7c, 0x9b, 0xff]) };

function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const getTheme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/**
 * Noise-grain portrait. Every grain is a particle: the pointer brushes nearby grains along its path with a
 * little scatter and swirl, displaced grains fade toward blue, and they drift back home. Idle = plain image.
 */
export function PortraitNoise() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "light" as const);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let alive = true;
    let cleanup = () => {};
    const RAMP = RAMPS[theme];
    const img = new Image();
    img.src = SRC[theme];

    img.onload = () => {
      if (!alive) return;
      const W = img.naturalWidth;
      const H = img.naturalHeight;
      canvas.width = W;
      canvas.height = H;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0);
      canvas.dataset.ready = "1"; // hides the CSS placeholder, which would otherwise stay behind moved grains
      if (reduce) return;

      const src = ctx.getImageData(0, 0, W, H).data;
      let n = 0;
      for (let i = 3; i < src.length; i += 4) if (src[i] > 0) n++;
      const hx = new Float32Array(n), hy = new Float32Array(n);
      const ox = new Float32Array(n), oy = new Float32Array(n);
      const vx = new Float32Array(n), vy = new Float32Array(n);
      const mass = new Float32Array(n);
      const jx = new Float32Array(n), jy = new Float32Array(n); // each grain's own drift direction
      const spin = new Float32Array(n);
      for (let i = 0, k = 0; i < W * H; i++) {
        if (src[i * 4 + 3] > 0) {
          hx[k] = i % W;
          hy[k] = (i / W) | 0;
          mass[k] = 0.4 + Math.random() * 1.2; // uneven response = ragged, organic edge
          const a = Math.random() * Math.PI * 2;
          jx[k] = Math.cos(a);
          jy[k] = Math.sin(a);
          spin[k] = Math.random() < 0.5 ? -1 : 1;
          k++;
        }
      }
      const out = ctx.createImageData(W, H);
      const buf = new Uint32Array(out.data.buffer);

      const SIGMA = 42; // canvas px (≈20 css px)
      const REACH = SIGMA * 3;
      const MAX_OFF = 40; // soft limit: offsets saturate smoothly toward this
      let tx = 0, ty = 0; // pointer target
      let px = 0, py = 0; // eased pointer
      let mvx = 0, mvy = 0; // smoothed pointer velocity
      let inside = false, running = false, fresh = true;

      const frame = () => {
        // ease the pointer so fast moves don't jerk the grains
        const nx = px + (tx - px) * 0.25, ny = py + (ty - py) * 0.25;
        mvx = mvx * 0.8 + (nx - px) * 0.2;
        mvy = mvy * 0.8 + (ny - py) * 0.2;
        px = nx;
        py = ny;
        const speed = Math.hypot(mvx, mvy);
        // a resting cursor only breathes on the grains; moving it brushes them along
        const strength = inside ? Math.min(1, 0.18 + speed * 0.12) : 0;

        buf.fill(0);
        let moving = false;
        for (let k = 0; k < n; k++) {
          let ax = 0, ay = 0;
          if (strength > 0) {
            const dx = hx[k] - px, dy = hy[k] - py;
            if (dx > -REACH && dx < REACH && dy > -REACH && dy < REACH) {
              const d2 = dx * dx + dy * dy;
              const f = Math.exp(-d2 / (2 * SIGMA * SIGMA)) * strength * mass[k];
              if (f > 0.002) {
                const d = Math.sqrt(d2) + 8;
                const rx = dx / d, ry = dy / d;
                ax = rx * f * 0.45 // gentle parting
                  + mvx * f * 0.09 // carried along with the stroke
                  - ry * spin[k] * f * 0.25 // slight swirl
                  + jx[k] * f * 0.35; // scatter, so grains don't move as one sheet
                ay = ry * f * 0.45 + mvy * f * 0.09 + rx * spin[k] * f * 0.25 + jy[k] * f * 0.35;
              }
            }
          }
          let x = ox[k], y = oy[k];
          // slow, slightly underdamped return: grains settle back instead of snapping home
          vx[k] = (vx[k] + ax - x * 0.028) * 0.9;
          vy[k] = (vy[k] + ay - y * 0.028) * 0.9;
          x += vx[k];
          y += vy[k];
          const off = Math.hypot(x, y);
          if (off > MAX_OFF * 0.6) {
            const lim = MAX_OFF * Math.tanh(off / MAX_OFF) / off; // smooth saturation, no hard wall
            x *= lim;
            y *= lim;
          }
          ox[k] = x;
          oy[k] = y;
          if (off > 0.08 || Math.abs(vx[k]) + Math.abs(vy[k]) > 0.02) moving = true;
          const gx = (hx[k] + x + 0.5) | 0, gy = (hy[k] + y + 0.5) | 0;
          if (gx >= 0 && gx < W && gy >= 0 && gy < H) buf[gy * W + gx] = RAMP[Math.min(STEPS - 1, (off * 0.4) | 0)];
        }
        ctx.putImageData(out, 0, 0);

        if (moving || inside) raf = requestAnimationFrame(frame);
        else {
          running = false;
          ctx.clearRect(0, 0, W, H);
          ctx.drawImage(img, 0, 0);
        }
      };

      const toCanvas = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
      };
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        [tx, ty] = toCanvas(e);
        if (fresh) {
          px = tx;
          py = ty;
          fresh = false;
        }
        inside = true;
        if (!running) {
          running = true;
          raf = requestAnimationFrame(frame);
        }
      };
      const leave = () => {
        inside = false;
        fresh = true;
      };
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerleave", leave);
      cleanup = () => {
        canvas.removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerleave", leave);
      };
    };

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      cleanup();
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Portrait of Ali Aziz smiling, in glasses"
      className="portrait-canvas relative block aspect-[840/920] w-full"
    />
  );
}
