import React, { useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { clamp01 } from "./kit";

/* A real globe, painted pixel by pixel: NASA day map, NASA night-light map, any axis and any sun direction.
   Screen axes: x right, y up, z towards the viewer. The axis leans `roll` degrees to the right, then `nod` degrees towards the viewer. */
export type V3 = [number, number, number];
export type Cam = { lon: number; roll?: number; nod?: number };
const R_ = Math.PI / 180;
/** rows: screen vector → earth vector (x at lon 0, y north, z at lon 90 W), before the daily turn */
const basis = (roll: number, nod: number): [V3, V3, V3] => { const a = roll * R_, b = nod * R_, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return [[ca, -sa, 0], [sa * cb, ca * cb, sb], [-sa * sb, -ca * sb, cb]]; };   // east, north axis, front
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** place on the globe → screen (unit radius, y down); z > 0 means the near side */
export const proj = (lat: number, lon: number, cam: Cam): [x: number, y: number, z: number] => { const [E, N, F] = basis(cam.roll ?? 0, cam.nod ?? 0), p = lat * R_, q = (lon - cam.lon) * R_, e = Math.cos(p) * Math.sin(q), n = Math.sin(p), f = Math.cos(p) * Math.cos(q); return [E[0] * e + N[0] * n + F[0] * f, -(E[1] * e + N[1] * n + F[1] * f), E[2] * e + N[2] * n + F[2] * f]; };
/** a circle of latitude as two svg paths: near side and far side */
export const parallel = (lat: number, cam: Cam, r: number, k = 1): [string, string] => { let a = "", b = "", pa = false, pb = false; for (let i = 0; i <= 180; i++) { const [x, y, z] = proj(lat, cam.lon + i * 2, cam), s = `${(x * r * k).toFixed(1)} ${(y * r * k).toFixed(1)}`; if (z >= 0) { a += (pa ? "L" : "M") + s; pa = true; pb = false; } else { b += (pb ? "L" : "M") + s; pb = true; pa = false; } } return [a, b]; };
type Tex = { d: Uint8ClampedArray; w: number; h: number };
const cache: Record<string, Tex> = {}, wait: Record<string, Promise<Tex>> = {};
const load = (f: string) => (wait[f] ??= new Promise((ok, no) => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(im, 0, 0); ok((cache[f] = { d: g.getImageData(0, 0, im.width, im.height).data, w: im.width, h: im.height })); }; im.onerror = no; im.src = staticFile(`seasons/${f}.webp`); }));
const useTex = () => { const [ok, set] = useState(!!cache.day && !!cache.night), [h] = useState(() => (cache.day && cache.night ? null : delayRender("globe maps"))); useLayoutEffect(() => { if (!ok) Promise.all([load("day"), load("night")]).then(() => { set(true); }); }, []); useLayoutEffect(() => { if (ok && h !== null) continueRender(h); }, [ok]); return ok; };
/** `sun`: direction of the sun in screen axes, or none for an evenly lit globe. `soft`: half-width of the twilight band. `warm`: golden daylight, 0–1 */
export const Globe: React.FC<{ px: number; cam: Cam; sun?: V3; soft?: number; warm?: number; night?: number; style?: React.CSSProperties }> = ({ px, cam, sun, soft = 0.09, warm = 0, night = 1, style }) => {
  const ref = useRef<HTMLCanvasElement>(null), ok = useTex();
  useLayoutEffect(() => {
    if (!ok || !ref.current) return; const g = ref.current.getContext("2d")!, im = g.createImageData(px, px), o = im.data, D = cache.day, T = cache.night, [E, N, F] = basis(cam.roll ?? 0, cam.nod ?? 0), r = px / 2 - 1, w = D.w, h = D.h, tw = T.w, sl = sun ? Math.hypot(...sun) : 1, s: V3 = sun ? [sun[0] / sl, sun[1] / sl, sun[2] / sl] : [0, 0, 1];
    for (let j = 0; j < px; j++) { const y = (px / 2 - 0.5 - j) / r, y2 = y * y; for (let i = 0; i < px; i++) { const x = (i - px / 2 + 0.5) / r, d2 = x * x + y2; if (d2 > 1.012) continue; const rr = Math.sqrt(d2), cov = clamp01((1 - rr) * r + 0.5); if (cov <= 0) continue; const q = rr > 0.9995 ? 0.9995 / rr : 1, X = x * q, Y = y * q, z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y));
      const e = E[0] * X + E[1] * Y + E[2] * z, n = N[0] * X + N[1] * Y + N[2] * z, f = F[0] * X + F[1] * Y + F[2] * z; let u = (Math.atan2(e, f) / R_ + cam.lon + 180) / 360; u -= Math.floor(u); const v = 0.5 - Math.asin(n < -1 ? -1 : n > 1 ? 1 : n) / Math.PI;
      const tx = u * w - 0.5, ty = v * h - 0.5, x0 = Math.floor(tx), y0 = Math.max(0, Math.min(h - 2, Math.floor(ty))), fx = tx - x0, fy = clamp01(ty - y0), xa = (x0 + w) % w, xb = (x0 + 1) % w, p0 = (y0 * w + xa) * 4, p1 = (y0 * w + xb) * 4, p2 = p0 + w * 4, p3 = p1 + w * 4, a0 = (1 - fx) * (1 - fy), a1 = fx * (1 - fy), a2 = (1 - fx) * fy, a3 = fx * fy;
      const limb = 0.72 + 0.28 * Math.min(1, z * 1.7), lit = sun ? s[0] * X + s[1] * Y + s[2] * z : 1; let k = sun ? clamp01((lit + soft) / (2 * soft)) : 1; k = k * k * (3 - 2 * k); const sh = limb * (sun ? 0.86 + 0.2 * Math.max(0, lit) : 1.02), k2 = (j * px + i) * 4;
      for (let c = 0; c < 3; c++) { const dy = (D.d[p0 + c] * a0 + D.d[p1 + c] * a1 + D.d[p2 + c] * a2 + D.d[p3 + c] * a3) * sh * (warm ? 1 + warm * [0.16, 0.0, -0.42][c] : 1) + warm * [26, 14, 0][c]; let col = dy; if (k < 1) { const nt = (T.d[p0 + c] * a0 + T.d[p1 + c] * a1 + T.d[p2 + c] * a2 + T.d[p3 + c] * a3) * (0.6 + 0.4 * limb) * night + dy * (1 - night); col = dy * k + nt * (1 - k) + (sun ? [52, 18, -8][c] * 4 * k * (1 - k) * 0.6 : 0); } o[k2 + c] = col; }
      o[k2 + 3] = 255 * cov; } }
    g.putImageData(im, 0, 0);
  });
  return <canvas ref={ref} width={px} height={px} style={{ position: "absolute", ...style }} />;
};
/** soft paper shadow under a globe */
export const Shade: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.05, width: w, height: w * 0.1, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(26,29,50,0.32), rgba(26,29,50,0))" }} />;
export { dot };
