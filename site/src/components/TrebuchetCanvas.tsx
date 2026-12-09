import { useEffect, useRef } from 'react';
import { labelRows, landings, type HeroConfig } from '../hero';
import { displayName } from '../site';

// One throw per configuration: the counterweight drops, arm and sling whip, the sphere flies a parabola
// and stays on the ground with its score; the arm settles and reloads. After the last throw the field clears.
export const THROW_MS = 5600;
const RELEASE = .9, FLIGHT = 1.5, LAND = RELEASE + FLIGHT, RELOAD = 3.2, FADE = 4.4;
const AMBER = '#FFB347', RUST = '#7A4A12', CYAN = '#7CF4FF', IVORY = '#EDE6D6', NIGHT = '#06080E';
const TAU = Math.PI * 2, TH0 = Math.PI - .55, TH1 = 1.5 * Math.PI + .45, TUP = 1.5 * Math.PI, PH1 = 1.5 * Math.PI + .75;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const sm = (u: number) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const B8 = (() => { let m = [[0]]; while (m.length < 8) { const s = m.length; m = Array.from({ length: s * 2 }, (_, y) => Array.from({ length: s * 2 }, (_, x) => m[y % s][x % s] * 4 + [[0, 2], [3, 1]][Math.floor(y / s)][Math.floor(x / s)])); } return m.map((row) => row.map((v) => (v + .5) / 64)); })();
const PAL = [[6, 8, 14], [122, 74, 18], [255, 179, 71]];
const hash = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

/** Arm angle th and sling angle ph (null = sling hangs) at time t of a throw. */
function pose(t: number) {
  if (t < RELEASE) { const u = t / RELEASE; return { th: TH0 + (TH1 - TH0) * u * u, ph: PH1 * u * u * u as number | null, loaded: true, reload: null as number | null }; }
  if (t < RELOAD) { const k = t - RELEASE; return { th: TUP + (TH1 - TUP + .35) * Math.exp(-k * 1.6) * Math.cos(k * 5.2), ph: null, loaded: false, reload: null }; }
  const u = sm((t - RELOAD) / 1.9);
  return { th: TUP + (TH0 - TUP) * u, ph: null, loaded: t > 4.7, reload: u };
}

/** Scene layout in CSS pixels. left: where the scene may start (right of the text column on desktop); top: lowest box above the flight. */
function layout(W: number, H: number, left: number | undefined, top: number | undefined) {
  const narrow = W <= 680, gy = H * (narrow ? .74 : .8);
  const x0 = narrow ? 0 : left ?? W * .5, right = W - (narrow ? 12 : clamp(W * .034, 18, 44));
  const s = narrow ? Math.min(W * .075, H * .11) : Math.min((right - x0) * .07, H * .065);
  const px = x0 + s * 2.7, fieldLeft = px + s * 2.2, R = Math.max(5, s * .2);
  const cx = (fieldLeft + right) / 2, half = (right - fieldLeft) / 2 - R;
  const apex = narrow ? H * .16 : Math.max(H * .1, (top ?? 0) + 40);
  return { narrow, gy, s, px, py: gy - s * 2.1, L: s * 2.6, l: s * .8, S: s * 1.5, R, cx, half, zone: half * .4, apex };
}
type Layout = ReturnType<typeof layout>;

export function TrebuchetCanvas({ configs, left, top, onFrame, onStep }: { configs: HeroConfig[]; left?: number; top?: number; onFrame: (ms: number) => void; onStep: (step: number, landed: boolean) => void }) {
  const low = useRef<HTMLCanvasElement>(null), high = useRef<HTMLCanvasElement>(null);
  const props = useRef({ configs, left, top, onFrame, onStep });
  props.current = { configs, left, top, onFrame, onStep };
  useEffect(() => {
    const canvas = low.current!, overlay = high.current!, ctx = canvas.getContext('2d'), x = overlay.getContext('2d');
    if (!ctx || !x) return;
    let frame = 0, visible = false, lastKey = '', bgKey = '', t0: number | undefined;

    // Dithered night: stars, the amber ground line and the hatched ground, drawn at 1/3 resolution when the size changes.
    const background = (W: number, H: number, gy: number) => {
      const w = Math.max(2, Math.ceil(W / 3)), h = Math.max(2, Math.ceil(H / 3)), floor = gy / 3, key = `${w}x${h}@${floor}`;
      if (key === bgKey) return; bgKey = key; canvas.width = w; canvas.height = h;
      const image = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let px = 0; px < w; px++) {
        const T = B8[y & 7][px & 7]; let ink = 0;
        if (y >= floor) {
          if (y < floor + 1.2) ink = 2;
          else if (.16 * (1 - (y - floor) / (h * .25)) + ((Math.floor(px / 7) % 2 && y < floor + 4) ? .3 : 0) > T) ink = 1;
        } else if (hash(px, y) > .996) ink = 1;
        const c = PAL[ink], i = (y * w + px) * 4;
        image.data[i] = c[0]; image.data[i + 1] = c[1]; image.data[i + 2] = c[2]; image.data[i + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
    };

    const ball = (bx: number, by: number, R: number) => {
      const g = x.createRadialGradient(bx - R * .35, by - R * .35, R * .1, bx, by, R);
      g.addColorStop(0, '#FFE2B0'); g.addColorStop(.5, AMBER); g.addColorStop(1, RUST);
      x.fillStyle = g; x.beginPath(); x.arc(bx, by, R, 0, TAU); x.fill();
    };
    const plate = (text: string, px: number, py: number, color: string, size: number, align: 'left' | 'center', W: number) => {
      x.font = `600 ${size}px "JetBrains Mono", ui-monospace, monospace`;
      const w = x.measureText(text).width + 10, X = clamp(align === 'center' ? px - w / 2 : px, 0, W - w);
      x.fillStyle = 'rgba(6,8,14,.9)'; x.fillRect(X, py - size - 4, w, size + 8);
      x.strokeStyle = color; x.lineWidth = 1; x.strokeRect(X + .5, py - size - 3.5, w - 1, size + 7);
      x.fillStyle = color; x.textAlign = 'left'; x.fillText(text, X + 5, py + 1);
    };
    const scoreText = (c: HeroConfig, narrow: boolean) => narrow ? `${Math.round(c.quality)} %` : `${displayName(c.harness).split(' ')[0]} · ${displayName(c.approach)}  ${Math.round(c.quality)} %`;
    const caption = (text: string, cx: number, y: number, color: string, align: 'left' | 'center' | 'right') => {
      const w = x.measureText(text).width, X = align === 'left' ? cx : align === 'right' ? cx - w : cx - w / 2;
      x.fillStyle = 'rgba(6,8,14,.85)'; x.fillRect(X - 3, y - 10, w + 6, 14); x.fillStyle = color; x.textAlign = 'left'; x.fillText(text, X, y);
    };

    const tick = (now: number) => {
      const { configs, left, top, onFrame, onStep } = props.current;
      t0 ??= now;
      const rect = overlay.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, W = rect.width, H = rect.height;
      const hw = Math.round(W * dpr), hh = Math.round(H * dpr);
      if (overlay.width !== hw || overlay.height !== hh) { overlay.width = hw; overlay.height = hh; }
      const g: Layout = layout(W, H, left, top);
      background(W, H, g.gy);
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);

      const n = configs.length, T = n ? ((now - t0) / 1000) % (n * THROW_MS / 1000) : RELEASE / 2;
      const i = n ? Math.floor(T / (THROW_MS / 1000)) : 0, t = n ? T - i * THROW_MS / 1000 : 0;
      const landed = t >= LAND, key = `${i}:${landed}`;
      if (n && key !== lastKey) { lastKey = key; onStep(i, landed); }

      // Target interval around the flag, and what each side of it means.
      x.fillStyle = 'rgba(124,244,255,.10)'; x.fillRect(g.cx - g.zone, g.gy - 2, g.zone * 2, 6);
      x.strokeStyle = CYAN; x.lineWidth = 1.2; x.setLineDash([3, 3]);
      for (const v of [g.cx - g.zone, g.cx + g.zone]) { x.beginPath(); x.moveTo(v, g.gy - 14); x.lineTo(v, g.gy + 8); x.stroke(); }
      x.setLineDash([]);
      const fh = Math.max(22, g.s * 1.6);
      x.strokeStyle = IVORY; x.beginPath(); x.moveTo(g.cx, g.gy); x.lineTo(g.cx, g.gy - fh); x.stroke();
      x.fillStyle = CYAN; x.beginPath(); x.moveTo(g.cx, g.gy - fh); x.lineTo(g.cx + fh * .38, g.gy - fh * .84); x.lineTo(g.cx, g.gy - fh * .68); x.fill();
      x.font = `600 ${g.narrow ? 9 : 10}px "JetBrains Mono", ui-monospace, monospace`;
      caption('← fewer tokens', g.cx - g.half - g.R, g.gy + 22, 'rgba(237,230,214,.75)', 'left');
      caption('100% tests', g.cx, g.gy + 22, CYAN, 'center');
      caption('more tokens →', g.cx + g.half + g.R, g.gy + 22, 'rgba(237,230,214,.75)', 'right');

      // Spheres already thrown stay on the ground with their score; labels that would overlap stack upward.
      const lands = landings(configs), lx = lands.map((l) => g.cx + l.side * l.miss * g.half);
      x.font = `600 10px "JetBrains Mono", ui-monospace, monospace`;
      const rows = labelRows(configs.map((c, k) => { const w = x.measureText(scoreText(c, g.narrow)).width + 10, a = clamp(lx[k] - w / 2, 0, W - w); return { left: a, right: a + w }; }));
      const marker = (k: number, age: number) => {
        ball(lx[k], g.gy - g.R, g.R);
        if (age < .4) return;
        const prev = x.globalAlpha; x.globalAlpha = prev * Math.min(1, (age - .4) / .4);
        const up = g.gy - Math.max(fh, g.R * 2) - 12 - rows[k] * 20;
        x.strokeStyle = 'rgba(237,230,214,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(lx[k], g.gy - g.R * 2); x.lineTo(lx[k], up); x.stroke();
        plate(scoreText(configs[k], g.narrow), lx[k], up, Math.abs(lx[k] - g.cx) <= g.zone ? CYAN : IVORY, 10, 'center', W);
        x.globalAlpha = prev;
      };
      // Trebuchet: frame, counterweight on the short end, arm, pivot, sling.
      const p = pose(t), ex = g.px + Math.cos(p.th) * g.L, ey = g.py + Math.sin(p.th) * g.L, wx = g.px - Math.cos(p.th) * g.l, wy = g.py - Math.sin(p.th) * g.l, s = g.s;
      x.lineCap = 'round'; x.strokeStyle = IVORY; x.lineWidth = Math.max(1.5, s * .07);
      x.beginPath(); x.moveTo(g.px - s * 1.2, g.gy); x.lineTo(g.px, g.py); x.lineTo(g.px + s * 1.2, g.gy); x.moveTo(g.px - s * 1.6, g.gy); x.lineTo(g.px + s * 1.6, g.gy); x.stroke();
      x.lineWidth = 1; x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx, wy + s * .35); x.stroke();
      x.fillStyle = RUST; x.strokeStyle = AMBER; x.fillRect(wx - s * .42, wy + s * .35, s * .84, s * .7); x.strokeRect(wx - s * .42, wy + s * .35, s * .84, s * .7);
      x.lineWidth = Math.max(2, s * .1); x.beginPath(); x.moveTo(wx, wy); x.lineTo(ex, ey); x.stroke();
      x.fillStyle = CYAN; x.beginPath(); x.arc(g.px, g.py, Math.max(2, s * .1), 0, TAU); x.fill();
      let qx: number, qy: number;
      if (p.ph !== null) { qx = ex + Math.cos(p.ph) * g.S; qy = Math.min(g.gy - g.R, ey + Math.sin(p.ph) * g.S); }
      else { qx = ex + (p.reload !== null ? sm(p.reload) * g.S * .9 : 0); qy = Math.min(g.gy - g.R, p.reload !== null ? g.gy - g.R : ey + g.S); }
      x.strokeStyle = 'rgba(237,230,214,.7)'; x.lineWidth = 1; x.lineCap = 'butt'; x.beginPath(); x.moveTo(ex, ey); x.lineTo(qx, qy); x.stroke();
      if (p.loaded) { x.globalAlpha = t > 4.7 ? sm((t - 4.7) / .4) : 1; ball(qx, qy, g.R); x.globalAlpha = 1; }

      // Landed spheres and their scores sit in front of the trebuchet arm.
      x.globalAlpha = i === n - 1 && t > FADE ? 1 - sm((t - FADE) / .9) : 1;
      for (let k = 0; k < i; k++) marker(k, 9);
      if (n && landed) marker(i, t - LAND);
      x.globalAlpha = 1;

      // Flight: a parabola from the release point to the landing point, its trail fading once the sphere lands.
      if (n && t >= RELEASE) {
        const rx = g.px + Math.cos(TH1) * g.L + Math.cos(PH1) * g.S, ry = g.py + Math.sin(TH1) * g.L + Math.sin(PH1) * g.S;
        const ly = g.gy - g.R, rise = Math.max(0, (ry + ly) / 2 - g.apex), f = clamp((t - RELEASE) / FLIGHT, 0, 1);
        const at = (u: number) => [rx + (lx[i] - rx) * u, ry + (ly - ry) * u - 4 * rise * u * (1 - u)];
        x.globalAlpha = landed ? Math.max(0, 1 - (t - LAND) / 1.2) : 1;
        x.fillStyle = 'rgba(255,179,71,.4)';
        for (let u = 0; u < f; u += .025) { const [kx, ky] = at(u); x.fillRect(kx - 1, ky - 1, 2, 2); }
        x.globalAlpha = 1;
        if (!landed) { const [bx, by] = at(f); ball(bx, by, g.R); }
        else if (t - LAND < .9) {
          const d = (t - LAND) / .9, rr = g.R + d * s * 1.4;
          x.strokeStyle = `rgba(124,244,255,${.6 * (1 - d)})`; x.lineWidth = 1.5; x.beginPath(); x.ellipse(lx[i], g.gy, rr, rr * .25, 0, 0, TAU); x.stroke();
        }
      }
      if (n) plate(configs[i].label, g.px - s * 1.6, g.gy + 44, AMBER, 11, 'left', W);

      onFrame(t * 1000);
      if (visible) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; cancelAnimationFrame(frame); if (visible) frame = requestAnimationFrame(tick); });
    observer.observe(overlay);
    return () => { visible = false; cancelAnimationFrame(frame); observer.disconnect(); };
  }, []);
  return <><canvas ref={low} className="nightCanvas" aria-hidden="true" /><canvas ref={high} className="heroOverlay" aria-hidden="true" /></>;
}
