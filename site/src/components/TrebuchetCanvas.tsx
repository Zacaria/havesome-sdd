import { useEffect, useRef } from 'react';
import { labelRows, landings, placeLabels, type HeroConfig } from '../hero';
import { displayName } from '../site';

const B8 = (() => {
  let m = [[0]];
  while (m.length < 8) {
    const s = m.length;
    m = Array.from({ length: s * 2 }, (_, y) =>
      Array.from(
        { length: s * 2 },
        (_, x) =>
          m[y % s][x % s] * 4 +
          [
            [0, 2],
            [3, 1],
          ][Math.floor(y / s)][Math.floor(x / s)],
      ),
    );
  }
  return m.map((row) => row.map((v) => (v + 0.5) / 64));
})();
const PAL = [
  [6, 8, 14],
  [122, 74, 18],
  [255, 179, 71],
  [124, 244, 255],
];
const TAU = Math.PI * 2,
  TH0 = Math.PI - 0.55,
  TH1 = 1.5 * Math.PI + 0.45,
  TUP = 1.5 * Math.PI,
  PH1 = 1.5 * Math.PI + 0.75;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const sm = (v: number) => {
  const u = clamp(v, 0, 1);
  return u * u * (3 - 2 * u);
};
const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

export function TrebuchetCanvas({ configs }: { configs: HeroConfig[] }) {
  const low = useRef<HTMLCanvasElement>(null),
    high = useRef<HTMLCanvasElement>(null),
    current = useRef(configs);
  current.current = configs;
  useEffect(() => {
    const canvas = low.current as HTMLCanvasElement,
      overlay = high.current as HTMLCanvasElement,
      ctx = canvas.getContext('2d'),
      x = overlay.getContext('2d');
    const off = document.createElement('canvas'),
      d = off.getContext('2d', { willReadFrequently: true });
    if (!ctx || !x || !d) return;
    let raf = 0,
      visible = false,
      start: number | undefined,
      bgKey = '',
      bg = new Uint8Array(0);
    const tick = (now: number) => {
      start ??= now;
      const configs = current.current,
        n = configs.length;
      if (!n) return;
      const rect = overlay.getBoundingClientRect(),
        W = rect.width,
        H = rect.height,
        narrow = W <= 680,
        k = narrow ? 2 : 3,
        dpr = window.devicePixelRatio || 1;
      const w = Math.ceil(W / k),
        h = Math.ceil(H / k),
        pad = narrow ? 14 : clamp(W * 0.034, 18, 44),
        gy = H * (narrow ? 0.74 : 0.8);
      const s = narrow ? Math.min(W * 0.1, H * 0.11) : Math.min(H * 0.13, W * 0.055),
        px = pad + s * (narrow ? 2.3 : 1.7),
        py = gy - s * 2.1;
      const L = s * 2.6,
        l = s * 0.8,
        S = s * 1.5,
        fieldLeft = px + s * 2.6,
        right = W - pad,
        R = Math.max(narrow ? 6 : 8, s * 0.26);
      const cx = (fieldLeft + right) / 2,
        half = (right - fieldLeft) / 2 - R,
        zone = half * 0.4,
        fh = Math.max(22, s * 1.6);
      const key = `${w}:${h}:${gy}:${k}`;
      if (key !== bgKey) {
        bgKey = key;
        canvas.width = off.width = w;
        canvas.height = off.height = h;
        bg = new Uint8Array(w * h);
        for (let y = 0; y < h; y++)
          for (let xx = 0; xx < w; xx++) {
            const floor = gy / k,
              T = B8[y & 7][xx & 7];
            let ink = 0;
            if (y >= floor) {
              if (y < floor + 1.2) ink = 2;
              else if (
                0.16 * (1 - (y - floor) / (h * 0.25)) +
                  (Math.floor(xx / 7) % 2 && y < floor + 4 ? 0.3 : 0) >
                T
              )
                ink = 1;
            } else if (hash(xx, y) > 0.996) ink = 1;
            bg[y * w + xx] = ink;
          }
      }
      if (overlay.width !== Math.round(W * dpr) || overlay.height !== Math.round(H * dpr)) {
        overlay.width = Math.round(W * dpr);
        overlay.height = Math.round(H * dpr);
      }
      d.setTransform(1, 0, 0, 1, 0, 0);
      d.clearRect(0, 0, w, h);
      d.setTransform(1 / k, 0, 0, 1 / k, 0, 0);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      const elapsed = ((now - start) / 1000) % (n * 6),
        i = Math.floor(elapsed / 6),
        t = elapsed - i * 6;
      const lands = landings(configs),
        lx = lands.map((v) => cx + v.side * v.miss * half),
        fade = i === n - 1 ? 1 - sm((t - 4.9) / 1.1) : 1;
      const energy = (a: number, c = 0) => `rgb(${Math.round(a * 255)},0,${Math.round(c * 255)})`;
      const line = (x1: number, y1: number, x2: number, y2: number) => {
        d.beginPath();
        d.moveTo(x1, y1);
        d.lineTo(x2, y2);
        d.stroke();
      };
      const ball = (bx: number, by: number, angle = 0, speed = 0) => {
        d.save();
        d.translate(bx, by);
        d.rotate(angle);
        d.scale(1 + 0.5 * speed, 1 - 0.2 * speed);
        const grad = d.createRadialGradient(-R * 0.35, -R * 0.35, R * 0.05, 0, 0, R * 1.2);
        grad.addColorStop(0, energy(1));
        grad.addColorStop(0.6, energy(0.85));
        grad.addColorStop(1, energy(0.45));
        d.fillStyle = grad;
        d.beginPath();
        d.arc(0, 0, R, 0, TAU);
        d.fill();
        d.restore();
      };
      d.lineWidth = 1.2 * k;
      d.lineCap = 'round';
      d.fillStyle = energy(0, 0.35);
      d.fillRect(cx - zone, gy - k, zone * 2, k * 2);
      d.strokeStyle = energy(0, 0.9);
      d.setLineDash([k * 2, k * 2]);
      for (const v of [cx - zone, cx + zone]) line(v, gy - 14, v, gy + 8);
      d.setLineDash([]);
      d.strokeStyle = energy(1);
      line(cx, gy, cx, gy - fh);
      d.fillStyle = energy(0, 1);
      d.beginPath();
      d.moveTo(cx, gy - fh);
      d.lineTo(cx + fh * 0.38, gy - fh * 0.84);
      d.lineTo(cx, gy - fh * 0.68);
      d.fill();
      let th: number,
        ph: number | null = null;
      if (t < 1.6) th = TUP + (TH0 - TUP) * sm(t / 1.6);
      else if (t < 2.2) th = TH0;
      else if (t < 3.1) {
        const u = (t - 2.2) / 0.9;
        th = TH0 + (TH1 - TH0) * u * u;
        ph = PH1 * u * u * u;
      } else {
        const q = t - 3.1;
        th = TUP + (TH1 - TUP + 0.35) * Math.exp(-q * 1.6) * Math.cos(q * 5.2);
      }
      const ex = px + Math.cos(th) * L,
        ey = py + Math.sin(th) * L,
        wx = px - Math.cos(th) * l,
        wy = py - Math.sin(th) * l;
      d.strokeStyle = energy(1);
      d.lineWidth = Math.max(1.2 * k, s * 0.07);
      d.beginPath();
      d.moveTo(px - s * 1.2, gy);
      d.lineTo(px, py);
      d.lineTo(px + s * 1.2, gy);
      d.moveTo(px - s * 1.6, gy);
      d.lineTo(px + s * 1.6, gy);
      d.stroke();
      line(wx, wy, wx, wy + s * 0.35);
      d.fillStyle = energy(0.5);
      d.fillRect(wx - s * 0.42, wy + s * 0.35, s * 0.84, s * 0.7);
      d.strokeRect(wx - s * 0.42, wy + s * 0.35, s * 0.84, s * 0.7);
      d.lineWidth = Math.max(1.2 * k, s * 0.1);
      line(wx, wy, ex, ey);
      d.fillStyle = energy(0, 1);
      d.beginPath();
      d.arc(px, py, Math.max(k, s * 0.1), 0, TAU);
      d.fill();
      const qx = ph !== null ? ex + Math.cos(ph) * S : ex + (t < 2.2 ? sm(t / 1.6) * S * 0.9 : 0),
        qy =
          ph !== null
            ? Math.min(gy - R, ey + Math.sin(ph) * S)
            : Math.min(gy - R, t < 2.2 ? gy - R : ey + S);
      d.strokeStyle = energy(0.6);
      d.lineWidth = 1.2 * k;
      line(ex, ey, qx, qy);
      if (t < 3.1) {
        d.globalAlpha = sm((t - 1.2) / 0.4);
        ball(qx, qy);
        d.globalAlpha = 1;
      }
      d.globalAlpha = fade;
      for (let j = 0; j < i; j++) ball(lx[j], gy - R);
      if (t >= 4.6) ball(lx[i], gy - R);
      d.globalAlpha = 1;
      if (t >= 3.1) {
        const rx = px + Math.cos(TH1) * L + Math.cos(PH1) * S,
          ry = py + Math.sin(TH1) * L + Math.sin(PH1) * S,
          ly = gy - R,
          rise = Math.max(0, (ry + ly) / 2 - H * 0.2),
          f = clamp((t - 3.1) / 1.5, 0, 1);
        const at = (u: number) => [
          rx + (lx[i] - rx) * u,
          ry + (ly - ry) * u - 4 * rise * u * (1 - u),
        ];
        d.globalAlpha = t >= 4.6 ? Math.max(0, 1 - (t - 4.6) / 1.2) : 1;
        d.fillStyle = energy(0.3);
        for (let u = 0; u < f; u += 0.025) {
          const [xx, yy] = at(u);
          d.fillRect(xx, yy, k, k);
        }
        d.globalAlpha = 1;
        if (t < 4.6) {
          for (let j = 8; j >= 1; j--) {
            const u = Math.max(0, f - (0.12 * j) / 8),
              [xx, yy] = at(u);
            d.fillStyle = energy(0.1 + 0.7 * (1 - j / 8));
            d.beginPath();
            d.arc(xx, yy, R * (1 - (0.7 * j) / 8), 0, TAU);
            d.fill();
          }
          const [bx, by] = at(f),
            vx = lx[i] - rx,
            vy = ly - ry - 4 * rise * (1 - 2 * f),
            speed = Math.hypot(vx, vy),
            maxSpeed = Math.max(
              Math.hypot(vx, ly - ry - 4 * rise),
              Math.hypot(vx, ly - ry + 4 * rise),
            ),
            norm = speed / maxSpeed,
            ux = vx / speed,
            uy = vy / speed;
          for (const offset of [-1.7, -0.8, 0.8, 1.7]) {
            const sx = bx - uy * offset * R - ux * R * 1.6,
              sy = by + ux * offset * R - uy * R * 1.6,
              len = R * (3 + 4 * norm) * (Math.abs(offset) > 1 ? 0.7 : 1),
              grad = d.createLinearGradient(sx, sy, sx - ux * len, sy - uy * len);
            grad.addColorStop(0, energy(0, 1));
            grad.addColorStop(0.6, energy(0, 0.7));
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            d.strokeStyle = grad;
            d.lineWidth = 1.6 * k;
            line(sx, sy, sx - ux * len, sy - uy * len);
          }
          ball(bx, by, Math.atan2(vy, vx), norm);
        } else if (t - 4.6 < 0.9) {
          const q = (t - 4.6) / 0.9,
            rr = R + q * s * 1.4;
          d.globalAlpha = 1 - q;
          d.strokeStyle = energy(0, 0.6);
          d.beginPath();
          d.ellipse(lx[i], gy, rr, rr * 0.25, 0, 0, TAU);
          d.stroke();
          d.globalAlpha = 1;
        }
      }
      const pixels = d.getImageData(0, 0, w, h),
        image = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++)
        for (let xx = 0; xx < w; xx++) {
          const idx = y * w + xx,
            p = idx * 4,
            alpha = pixels.data[p + 3] / 255,
            A = (pixels.data[p] / 255) * alpha,
            C = (pixels.data[p + 2] / 255) * alpha,
            T = B8[y & 7][xx & 7],
            v = A * 2;
          let ink =
            C > A && C > T ? 3 : Math.min(2, Math.floor(v) + (v - Math.floor(v) > T ? 1 : 0));
          if (!ink) ink = bg[idx];
          const col = PAL[ink];
          image.data[p] = col[0];
          image.data[p + 1] = col[1];
          image.data[p + 2] = col[2];
          image.data[p + 3] = 255;
        }
      ctx.putImageData(image, 0, 0);
      x.textAlign = 'left';
      x.globalAlpha =
        sm(t / 0.3) *
        (t < 3.1 ? 1 : t < 3.5 ? 1 - 0.65 * sm((t - 3.1) / 0.4) : 0.35) *
        (1 - sm((t - 5.6) / 0.4));
      x.fillStyle = '#FFB347';
      x.font = `600 ${narrow ? 10 : 11}px "JetBrains Mono", monospace`;
      x.fillText('N E X T  T H R O W', pad, narrow ? 17 : 30);
      x.fillStyle = '#FFF4E0';
      x.font = `900 ${narrow ? 24 : clamp(W * 0.03, 30, 44)}px "Big Shoulders Display", sans-serif`;
      x.fillText(
        `${displayName(configs[i].harness)} · ${displayName(configs[i].approach)}`.toUpperCase(),
        pad,
        narrow ? 40 : 64,
      );
      x.globalAlpha = 1;
      x.font = `600 ${narrow ? 9 : 10}px "JetBrains Mono", monospace`;
      x.fillStyle = 'rgba(237,230,214,.75)';
      x.textAlign = 'left';
      const sides = gy + (narrow ? 36 : 22);
      x.fillText('← fewer tokens', fieldLeft, sides);
      x.textAlign = 'center';
      x.fillStyle = '#7CF4FF';
      x.fillText('100% tests', cx, gy + 22);
      x.textAlign = 'right';
      x.fillStyle = 'rgba(237,230,214,.75)';
      x.fillText('more tokens →', right, sides);
      const nameSize = narrow ? 9 : 10,
        lo = fieldLeft - s * (narrow ? 1 : 0.5),
        hi = right;
      let scoreSize = narrow ? 12 : 15;
      const formats = configs.map((c) => {
        const harness = displayName(c.harness).split(' ')[0],
          approach = displayName(c.approach),
          score = `${Math.round(c.quality)} %`;
        return [
          [`${harness} · ${approach}`, score],
          [harness, approach, score],
          [harness, score],
          [score],
        ];
      });
      const widthsFor = (f: number) =>
        formats.map(
          (options) =>
            Math.max(
              ...options[f].map((line, j) => {
                x.font = `${j === options[f].length - 1 ? 700 : 600} ${j === options[f].length - 1 ? scoreSize : nameSize}px "JetBrains Mono", monospace`;
                return x.measureText(line).width;
              }),
            ) + 10,
        );
      const oneRow = (w: number[]) => w.reduce((a, b) => a + b, 0) + (n - 1) * 6 <= hi - lo;
      let format = 0,
        widths = widthsFor(0);
      while (format < 3 && !oneRow(widths)) widths = widthsFor(++format);
      // Score-only plates that still overflow (phones, many configurations) alternate on two rows; shrink the type only if even that fails.
      let rows = labelRows(lx, widths, lo, hi);
      while (!rows && scoreSize > 6) {
        scoreSize -= 0.5;
        widths = widthsFor(format);
        rows = labelRows(lx, widths, lo, hi);
      }
      rows ??= lx.map(() => 0);
      const centers = placeLabels(lx, widths, rows, lo, hi),
        base = gy - Math.max(fh, 2 * R) - 14;
      const plates = configs
        .map((_c, j) => {
          const age = j < i ? 9 : j === i ? t - 4.6 : -1,
            alpha = sm((age - 0.4) / 0.4) * fade;
          const lines = formats[j][format],
            height = 10 + (lines.length - 1) * (nameSize + 3) + scoreSize + 2,
            bottom = base - rows[j] * (height + 6);
          return {
            j,
            alpha,
            lines,
            height,
            bottom,
            left: centers[j] - widths[j] / 2,
            top: bottom - height,
            color: Math.abs(lx[j] - cx) <= zone ? '#7CF4FF' : '#FFF4E0',
          };
        })
        .filter((p) => p.alpha > 0);
      // Leader lines first, so a line to the upper row never crosses a plate of the lower one.
      for (const p of plates) {
        x.globalAlpha = p.alpha;
        x.strokeStyle = 'rgba(237,230,214,.35)';
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(lx[p.j], gy - 2 * R);
        x.lineTo(centers[p.j], p.bottom);
        x.stroke();
      }
      for (const { j, alpha, lines, height, left, top, color } of plates) {
        x.globalAlpha = alpha;
        x.fillStyle = 'rgba(6,8,14,.9)';
        x.fillRect(left, top, widths[j], height);
        x.strokeStyle = color;
        x.strokeRect(left + 0.5, top + 0.5, widths[j] - 1, height - 1);
        x.textAlign = 'center';
        lines.forEach((line, z) => {
          const last = z === lines.length - 1;
          x.font = `${last ? 700 : 600} ${last ? scoreSize : nameSize}px "JetBrains Mono", monospace`;
          x.fillStyle = last ? color : 'rgba(237,230,214,.8)';
          x.fillText(
            line,
            centers[j],
            top + 5 + (z + 1) * (nameSize + 3) + (last ? scoreSize - nameSize - 2 : -2),
          );
        });
        x.globalAlpha = 1;
      }
      if (visible) raf = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(tick);
    });
    observer.observe(overlay);
    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);
  return (
    <>
      {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: Decorative canvases have no interactive fallback content. */}
      <canvas ref={low} className="nightCanvas" aria-hidden="true" />
      {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: Decorative canvases have no interactive fallback content. */}
      <canvas ref={high} className="heroOverlay" aria-hidden="true" />
    </>
  );
}
