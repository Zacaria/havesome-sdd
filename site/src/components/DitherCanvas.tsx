import { useEffect, useRef } from 'react';
import type { HeroConfig } from '../hero';

const B8 = (() => { let m = [[0]]; while (m.length < 8) { const s = m.length; m = Array.from({ length: s * 2 }, (_, y) => Array.from({ length: s * 2 }, (_, x) => m[y % s][x % s] * 4 + [[0, 2], [3, 1]][Math.floor(y / s)][Math.floor(x / s)])); } return m.map((row) => row.map((v) => (v + .5) / 64)); })();
const PAL = [[6, 8, 14], [122, 74, 18], [255, 179, 71], [124, 244, 255]];
const CYCLE_MS = 4600, HIT = .42;
const ease = (u: number) => u * u * (3 - 2 * u);
const hash = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

export function DitherCanvas({ configs, startX, onFrame, onStep }: { configs: HeroConfig[]; startX?: number; onFrame: (t: number) => void; onStep: (step: number, hit: boolean) => void }) {
  const low = useRef<HTMLCanvasElement>(null), high = useRef<HTMLCanvasElement>(null);
  const props = useRef({ configs, startX, onFrame, onStep });
  props.current = { configs, startX, onFrame, onStep };
  useEffect(() => {
    const canvas = low.current!, overlay = high.current!, ctx = canvas.getContext('2d'), hi = overlay.getContext('2d');
    if (!ctx || !hi) return;
    let frame = 0, visible = false, lastKey = '';
    const tick = (t: number) => {
      const { configs, startX, onFrame, onStep } = props.current;
      const rect = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      const W = Math.max(2, Math.ceil(rect.width / 3)), H = Math.max(2, Math.ceil(rect.height / 3));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const hw = Math.round(rect.width * dpr), hh = Math.round(rect.height * dpr);
      if (overlay.width !== hw || overlay.height !== hh) { overlay.width = hw; overlay.height = hh; }
      const step = Math.floor((t % (Math.max(1, configs.length) * CYCLE_MS)) / CYCLE_MS), p = (t % CYCLE_MS) / CYCLE_MS;
      const hit = p >= HIT, key = `${step}:${hit}`;
      if (key !== lastKey) { lastKey = key; onStep(step, hit); }
      const narrow = rect.width <= 680, floor = H * (narrow ? .72 : .8), wall = W * .88, top = H * (narrow ? .22 : .3);
      const r = Math.min(H, W * .5) * (narrow ? .13 : .1), sy = floor - r * .95;
      // Desktop: the next ball waits just right of the text column (startX), never closer than 7r to the wall.
      const x0 = narrow ? 1.6 * r : Math.min(wall - 7 * r, startX === undefined ? W * .5 : startX * W / rect.width);
      const impact = wall - 1.2 * r, f = Math.max(0, p - HIT - .06);
      const sx = hit ? impact - Math.min(1, (p - HIT) * 8) * .5 * r : x0 + (impact - x0) * Math.pow(p / HIT, 1.8);
      const yBall = sy + f * f * 60 * r, squash = hit ? Math.min(1, (p - HIT) * 12) * (1 - Math.min(1, f * 6)) : 0;
      const env = !hit ? 0 : p < .55 ? Math.min(1, (p - HIT) / .07) : 1 - ease(Math.min(1, (p - .55) / .35));
      const dent = configs.length ? r * (.25 + 1.1 * (100 - configs[step].quality) / 100) * env : r * .5 * env;
      const ENTER = .62, nextX = x0 - 2.6 * r + 2.6 * r * ease(Math.min(1, Math.max(0, (p - ENTER) / (1 - ENTER))));
      const image = ctx.createImageData(W, H);
      const ball = (x: number, y: number, cx: number, cy: number, sq: number, threshold: number) => {
        const dx = (x - cx) / (r * sq * 1.25), dy = (y - cy) / (r * (2 - sq) * .55), dd = dx * dx + dy * dy;
        if (dd >= 1) return -1;
        const light = .2 + .8 * Math.max(0, -dx * .55 - dy * .5 + Math.sqrt(1 - dd) * .7);
        return light > threshold ? 2 : light > threshold * .45 ? 1 : 0;
      };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const T = B8[y & 7][x & 7]; let ink = 0;
        if (y >= floor && !(x > wall - 2.8 * r && x < wall)) {
          if (y < floor + 1.2) ink = 2;
          else if (.16 * (1 - (y - floor) / (H * .25)) + ((Math.floor(x / 7) % 2 && y < floor + 4) ? .3 : 0) > T) ink = 1;
        }
        const wx = wall + dent * Math.exp(-(((y - sy) / (r * 1.1)) ** 2));
        if (x > wx && y > top && y < floor) ink = ((x + y) >> 1) % 3 === 0 ? 2 : .3 > T ? 1 : ink;
        if (hit && p < .8 && (narrow || x > W * .5)) {
          const R = (p - HIT) * W * .9, d = Math.hypot(x - wall, (y - sy) * 1.3);
          if (Math.exp(-(((d - R) / 2) ** 2)) * (1 - (p - HIT) / (.8 - HIT)) > T + .05) ink = 3;
        }
        if (!hit && x < sx && Math.abs(y - yBall) < r * .4 && .5 * Math.exp(-(sx - x) / (r * (1.5 + 5 * p))) > T) ink = Math.max(ink, 1);
        // Desktop: balls are hidden left of the text column edge, so they slide out from behind it.
        const shown = narrow || x >= x0 - 1.4 * r;
        const b = shown ? ball(x, y, sx, yBall, 1 - .3 * squash, T) : -1; if (b >= 0) ink = b;
        if (shown && p >= ENTER) { const next = ball(x, y, nextX, sy, 1, T); if (next >= 0) ink = next; }
        if (!ink && hash(x, y) > .996 && y < floor) ink = 1;
        const color = PAL[ink], i = (y * W + x) * 4;
        image.data[i] = color[0]; image.data[i + 1] = color[1]; image.data[i + 2] = color[2]; image.data[i + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
      hi.setTransform(dpr, 0, 0, dpr, 0, 0); hi.clearRect(0, 0, rect.width, rect.height);
      const kx = rect.width / W, ky = rect.height / H;
      const label = (text: string, x: number, y: number, alpha: number) => {
        if (alpha <= 0) return; hi.globalAlpha = alpha; hi.font = '600 11px "JetBrains Mono", monospace'; const w = hi.measureText(text).width + 10, left = Math.max(0, Math.min(rect.width - w, x * kx - w / 2)), above = (y - r * 1.1) * ky - 22;
        hi.fillStyle = 'rgba(6,8,14,.85)'; hi.fillRect(left, above, w, 17); hi.strokeStyle = '#FFB347'; hi.strokeRect(left + .5, above + .5, w - 1, 16); hi.fillStyle = '#EDE6D6'; hi.fillText(text, left + 5, above + 12); hi.globalAlpha = 1;
      };
      if (configs.length) {
        // On desktop the next ball slides out from behind the text column: its label fades in as it comes out.
        const out = (x: number) => narrow ? 1 : Math.max(0, Math.min(1, (x - x0 + 1.4 * r) / (1.4 * r)));
        if (p <= .6) label(configs[step].label, sx, yBall, out(sx));
        if (p >= ENTER) label(configs[(step + 1) % configs.length].label, nextX, sy, out(nextX));
        if (hit && p < .9) {
          hi.globalAlpha = Math.min(1, (p - HIT) * 8) * (p > .8 ? (.9 - p) * 10 : 1);
          hi.font = '700 13px "JetBrains Mono", monospace'; const text = `${Math.round(configs[step].quality)}%`, x = Math.min((wall + .4 * r) * kx, rect.width - hi.measureText(text).width - 4), y = sy * ky;
          hi.fillStyle = 'rgba(6,8,14,.85)'; hi.fillRect(x - 4, y - 14, hi.measureText(text).width + 8, 19); hi.fillStyle = '#7CF4FF'; hi.fillText(text, x, y); hi.globalAlpha = 1;
        }
      }
      onFrame(t);
      if (visible) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; cancelAnimationFrame(frame); if (visible) frame = requestAnimationFrame(tick); });
    observer.observe(canvas);
    return () => { visible = false; cancelAnimationFrame(frame); observer.disconnect(); };
  }, []);
  return <><canvas ref={low} className="nightCanvas" aria-hidden="true" /><canvas ref={high} className="heroOverlay" aria-hidden="true" /></>;
}
