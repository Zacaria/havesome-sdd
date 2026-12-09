import { useEffect, useRef } from 'react';

const B8 = (() => { let m = [[0]]; while (m.length < 8) { const s = m.length; m = Array.from({ length: s * 2 }, (_, y) => Array.from({ length: s * 2 }, (_, x) => m[y % s][x % s] * 4 + [[0, 2], [3, 1]][Math.floor(y / s)][Math.floor(x / s)])); } return m.map((r) => r.map((v) => (v + .5) / 64)); })();
const PAL = [[6, 8, 14], [122, 74, 18], [255, 179, 71], [124, 244, 255]];
/** Length of one crash cycle in ms: run-up, impact at half time, slow cyan shockwave. */
export const CYCLE = 4800;
const hash = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function shade(x: number, y: number, t: number, W: number, H: number, T: number) {
  const p = (t % CYCLE) / CYCLE, floor = H * .8, wall = W * .84, r = H * .12, sy = floor - r * .95;
  const k = p < .5 ? Math.pow(p / .5, 2.1) : 1, sx = -r + (wall - r * .72 + r) * k - (p > .5 ? Math.min(1, (p - .5) * 6) * r * .25 : 0);
  const after = p > .5 ? Math.min(1, (p - .5) * 10) : 0, dent = after * r * .55;
  if (p > .5 && (W < 180 || x > W * .5)) { const R = (p - .5) * W * 1.1, d = Math.hypot(x - wall, (y - sy) * 1.3), ring = Math.exp(-(((d - R) / 2.2) ** 2)) * (1 - (p - .5) * 1.9); if (ring > T + .05) return 3; }
  const wx = wall + dent * Math.exp(-(((y - sy) / (r * 1.1)) ** 2));
  if (x > wx && y > H * .22 && y < floor) return ((x + y) >> 1) % 3 === 0 ? 2 : (.3 > T ? 1 : 0);
  if (y >= floor) { if (y < floor + 1.2) return 2; const v = .18 * (1 - (y - floor) / (H - floor)) + ((Math.floor(x / 7) % 2 && y < floor + 4) ? .35 : 0); return v > T ? 1 : 0; }
  const sq = 1 - .3 * after, dx = (x - sx) / (r * sq * 1.25), dy = (y - sy) / (r * (2 - sq) * .55), dd = dx * dx + dy * dy;
  if (dd < 1) { const l = .2 + .8 * Math.max(0, -dx * .55 - dy * .5 + Math.sqrt(1 - dd) * .7); return l > T ? 2 : (l > T * .45 ? 1 : 0); }
  if (p < .5) { const fx = x - sx - r * 1.2, L = W * .34; if (fx > 0 && fx < L && Math.abs(y - sy + r * .1) < fx * .32 + 2 && .5 * (1 - fx / L) > T) return 1; if (x < sx && Math.abs(y - sy) < r * .45 && .55 * Math.exp(-(sx - x) / (r * (1.5 + 5 * p))) > T) return 1; }
  return hash(x, y) > .996 ? 1 : 0;
}
// Ported from the art-direction mockup: every low-res pixel is shaded, then thresholded with an 8×8 Bayer matrix
// into four inks (night, rust, amber, cyan). Animates only while on screen; one still frame for reduced motion.
export function DitherCanvas({ onFrame }: { onFrame: (t: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), callback = useRef(onFrame); callback.current = onFrame;
  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext('2d'); if (!ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)'); let frame = 0, visible = false;
    const draw = (t: number) => { const W = canvas.width, H = canvas.height, image = ctx.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const color = PAL[shade(x, y, t, W, H, B8[y & 7][x & 7])], i = (y * W + x) * 4; image.data[i] = color[0]; image.data[i + 1] = color[1]; image.data[i + 2] = color[2]; image.data[i + 3] = 255; } ctx.putImageData(image, 0, 0); callback.current(t); };
    const tick = (t: number) => { draw(t); if (visible && !reduced.matches) frame = requestAnimationFrame(tick); };
    const start = () => { cancelAnimationFrame(frame); if (reduced.matches) draw(2900); else if (visible) frame = requestAnimationFrame(tick); };
    const resize = new ResizeObserver(() => { const r = canvas.getBoundingClientRect(); canvas.width = Math.max(2, Math.ceil(r.width / 3)); canvas.height = Math.max(2, Math.ceil(r.height / 3)); start(); }); resize.observe(canvas);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); }); observer.observe(canvas); reduced.addEventListener('change', start);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); observer.disconnect(); reduced.removeEventListener('change', start); };
  }, []);
  return <canvas ref={ref} className="nightCanvas" aria-hidden="true" />;
}