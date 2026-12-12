"use client";

import { useEffect, useRef, useState } from "react";
import { posOf } from "./data";

/* ------------------------------------------------------------------ colormaps */
const VIRIDIS = ["#440154", "#482878", "#3e4989", "#31688e", "#26828e", "#1f9e89", "#35b779", "#6ece58", "#b5de2b", "#fde725"];
const RDBU = ["#053061", "#2166ac", "#4393c3", "#92c5de", "#d1e5f0", "#f7f7f7", "#fddbc7", "#f4a582", "#d6604d", "#b2182b", "#67001f"];
const MAGMA = ["#000004", "#1c1044", "#4f127b", "#812581", "#b5367a", "#e55064", "#fb8761", "#fec287", "#fcfdbf"];
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function lut(stops: string[]) {
  const c = stops.map(hex), out = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = (i / 255) * (c.length - 1), k = Math.min(c.length - 2, Math.floor(t)), f = t - k;
    for (let j = 0; j < 3; j++) out[i * 3 + j] = c[k][j] + (c[k + 1][j] - c[k][j]) * f;
  }
  return out;
}
export const CMAPS = { viridis: lut(VIRIDIS), rdbu: lut(RDBU), magma: lut(MAGMA) };
export type CmapName = keyof typeof CMAPS;
export function cmapCss(name: CmapName, t: number) {
  const L = CMAPS[name], i = Math.max(0, Math.min(255, Math.round(t * 255))) * 3;
  return `rgb(${L[i]},${L[i + 1]},${L[i + 2]})`;
}
export function cmapGradient(name: CmapName) {
  return `linear-gradient(90deg, ${Array.from({ length: 11 }, (_, i) => cmapCss(name, i / 10)).join(",")})`;
}
export const CH_COLORS = ["#06b6d4", "#8b5cf6", "#f59e0b", "#ef4444", "#10b981", "#ec4899", "#3b82f6", "#84cc16", "#f97316", "#14b8a6", "#a855f7", "#eab308"];

/* ------------------------------------------------------------------ canvas hook */
export function useCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ro = new ResizeObserver(() => setSize({ w: c.clientWidth, h: c.clientHeight }));
    ro.observe(c); setSize({ w: c.clientWidth, h: c.clientHeight });
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const c = ref.current; if (!c || !size.w || !size.h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(size.w * dpr); c.height = Math.round(size.h * dpr);
    const ctx = c.getContext("2d")!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, size.w, size.h);
    draw(ctx, size.w, size.h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, ...deps]);
  return ref;
}
function isDark() { return typeof document !== "undefined" && document.documentElement.classList.contains("dark"); }
function theme() {
  const d = isDark();
  return { grid: d ? "#27272a" : "#eceef3", axis: d ? "#a1a1aa" : "#6b7280", text: d ? "#e4e4e7" : "#1f2937", bg: d ? "#0b0b0f" : "#ffffff" };
}
function niceTicks(lo: number, hi: number, n = 5) {
  const span = hi - lo || 1, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) || mag * 10;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10));
  return out;
}
const fmt = (v: number) => (Math.abs(v) >= 1000 ? v.toFixed(0) : String(+v.toFixed(Math.abs(v) >= 10 ? 1 : 2)));

/* ------------------------------------------------------------------ time series */
export type Series = { y: ArrayLike<number>; color: string; label?: string; width?: number; alpha?: number; dash?: boolean };

export function LinePlot({ series, fs, t0, t1, height = 260, yLabel = "µV", yRange, onView, onPick, markers = [], xLabel = "time (s)", sampleAxis = false }: {
  series: Series[]; fs: number; t0: number; t1: number; height?: number; yLabel?: string; yRange?: [number, number];
  onView?: (t0: number, t1: number) => void; onPick?: (t: number) => void; markers?: { t: number; label?: string; color?: string }[]; xLabel?: string; sampleAxis?: boolean;
}) {
  const geo = useRef({ L: 56, R: 12, T: 10, B: 34, w: 0, h: 0, lo: 0, hi: 1 });
  const ref = useCanvas((ctx, w, h) => {
    const th = theme(), L = 56, R = 12, T = 10, B = 34, pw = w - L - R, ph = h - T - B;
    const i0 = Math.max(0, Math.floor(t0 * fs)), i1 = Math.min(Math.max(...series.map((s) => s.y.length)) - 1, Math.ceil(t1 * fs));
    let lo = Infinity, hi = -Infinity;
    if (yRange) [lo, hi] = yRange;
    else for (const s of series) for (let i = i0; i <= i1; i++) { const v = s.y[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
    if (!isFinite(lo)) { lo = -1; hi = 1; }
    const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
    geo.current = { L, R, T, B, w, h, lo, hi };
    const X = (t: number) => L + ((t - t0) / (t1 - t0)) * pw, Y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * ph;
    ctx.font = "11px var(--font-geist-sans), system-ui, sans-serif"; ctx.lineWidth = 1;
    for (const v of niceTicks(lo, hi, 5)) { const y = Y(v); ctx.strokeStyle = th.grid; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + pw, y); ctx.stroke(); ctx.fillStyle = th.axis; ctx.textAlign = "right"; ctx.fillText(fmt(v), L - 6, y + 4); }
    for (const t of niceTicks(t0, t1, Math.max(3, Math.floor(pw / 90)))) {
      const x = X(t); ctx.strokeStyle = th.grid; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, T + ph); ctx.stroke();
      ctx.fillStyle = th.axis; ctx.textAlign = "center"; ctx.fillText(sampleAxis ? String(Math.round(t * fs)) : fmt(t), x, T + ph + 16);
    }
    ctx.fillStyle = th.axis; ctx.textAlign = "center"; ctx.fillText(sampleAxis ? "sample" : xLabel, L + pw / 2, h - 3);
    ctx.save(); ctx.translate(12, T + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yLabel, 0, 0); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, pw, ph); ctx.clip();
    for (const s of series) {
      ctx.strokeStyle = s.color; ctx.globalAlpha = s.alpha ?? 1; ctx.lineWidth = s.width ?? 1.2; ctx.setLineDash(s.dash ? [5, 4] : []);
      ctx.beginPath();
      const n = i1 - i0 + 1, step = Math.max(1, Math.floor(n / (pw * 2)));
      if (step === 1) { for (let i = i0; i <= i1; i++) { const x = X(i / fs), y = Y(s.y[i]); if (i === i0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } }
      else {
        for (let i = i0; i <= i1; i += step) {
          let mn = Infinity, mx = -Infinity;
          for (let k = i; k < Math.min(i1 + 1, i + step); k++) { const v = s.y[k]; if (v < mn) mn = v; if (v > mx) mx = v; }
          const x = X(i / fs); if (i === i0) ctx.moveTo(x, Y(mn)); ctx.lineTo(x, Y(mn)); ctx.lineTo(x, Y(mx));
        }
      }
      ctx.stroke();
    }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    for (const m of markers) {
      const x = X(m.t); ctx.strokeStyle = m.color || "#f59e0b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, T + ph); ctx.stroke();
      if (m.label) { ctx.fillStyle = m.color || "#f59e0b"; ctx.textAlign = "left"; ctx.font = "600 11px system-ui"; ctx.fillText(m.label, Math.min(x + 4, L + pw - 90), T + 14); }
    }
    ctx.restore();
  }, [series, fs, t0, t1, yRange?.[0], yRange?.[1], markers]);

  // interactions: wheel = zoom, drag = pan, click = pick
  const drag = useRef<{ x: number; t0: number; t1: number; moved: boolean } | null>(null);
  const total = Math.max(...series.map((s) => s.y.length)) / fs;
  const clampView = (a: number, b: number) => { const span = Math.min(total, Math.max(0.2, b - a)); let s = Math.max(0, a); if (s + span > total) s = total - span; return [s, s + span] as const; };
  return (
    <canvas ref={ref} className="acad-canvas" style={{ height, cursor: onView ? "grab" : onPick ? "crosshair" : "default", touchAction: onView ? "none" : "auto" }}
      onWheel={(e) => { if (!onView) return; const g = geo.current, r = e.currentTarget.getBoundingClientRect(); const f = (e.clientX - r.left - g.L) / (g.w - g.L - g.R); const tc = t0 + f * (t1 - t0); const k = e.deltaY > 0 ? 1.25 : 0.8; const [a, b] = clampView(tc - (tc - t0) * k, tc + (t1 - tc) * k); onView(a, b); }}
      onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, t0, t1, moved: false }; }}
      onPointerMove={(e) => { const d = drag.current; if (!d || !onView) return; const g = geo.current; const dt = ((e.clientX - d.x) / (g.w - g.L - g.R)) * (d.t1 - d.t0); if (Math.abs(e.clientX - d.x) > 3) d.moved = true; const [a, b] = clampView(d.t0 - dt, d.t1 - dt); onView(a, b); }}
      onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d && !d.moved && onPick) { const g = geo.current, r = e.currentTarget.getBoundingClientRect(); const f = (e.clientX - r.left - g.L) / (g.w - g.L - g.R); if (f >= 0 && f <= 1) onPick(t0 + f * (t1 - t0)); } }}
    />
  );
}

/* ------------------------------------------------------------------ stacked channels */
export function StackPlot({ data, names, fs, t0, t1, scale, height = 420, highlight = [], colors }: { data: ArrayLike<number>[]; names: string[]; fs: number; t0: number; t1: number; scale: number; height?: number; highlight?: number[]; colors?: string[] }) {
  const ref = useCanvas((ctx, w, h) => {
    const th = theme(), L = 52, R = 10, T = 8, B = 26, pw = w - L - R, ph = h - T - B, n = data.length, lane = ph / n;
    const X = (t: number) => L + ((t - t0) / (t1 - t0)) * pw;
    ctx.font = "11px system-ui";
    for (const t of niceTicks(t0, t1, Math.max(3, Math.floor(pw / 90)))) { const x = X(t); ctx.strokeStyle = th.grid; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, T + ph); ctx.stroke(); ctx.fillStyle = th.axis; ctx.textAlign = "center"; ctx.fillText(fmt(t) + " s", x, h - 8); }
    const i0 = Math.max(0, Math.floor(t0 * fs)), i1 = Math.min(data[0].length - 1, Math.ceil(t1 * fs)), step = Math.max(1, Math.floor((i1 - i0) / (pw * 2)));
    data.forEach((y, c) => {
      const cy = T + lane * (c + 0.5), hl = highlight.includes(c);
      if (hl) { ctx.fillStyle = isDark() ? "rgba(245,158,11,.10)" : "rgba(245,158,11,.10)"; ctx.fillRect(L, T + lane * c, pw, lane); }
      ctx.fillStyle = hl ? "#d97706" : th.text; ctx.textAlign = "right"; ctx.font = "600 11px system-ui"; ctx.fillText(names[c], L - 8, cy + 4);
      ctx.save(); ctx.beginPath(); ctx.rect(L, T + lane * c - lane * 0.4, pw, lane * 1.8); ctx.clip();
      ctx.strokeStyle = colors?.[c] || CH_COLORS[c % CH_COLORS.length]; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = i0; i <= i1; i += step) {
        let mn = Infinity, mx = -Infinity;
        for (let k = i; k < Math.min(i1 + 1, i + step); k++) { const v = y[k]; if (v < mn) mn = v; if (v > mx) mx = v; }
        const x = X(i / fs); const a = cy - (mn / scale) * (lane / 2), b = cy - (mx / scale) * (lane / 2);
        if (i === i0) ctx.moveTo(x, a); ctx.lineTo(x, a); ctx.lineTo(x, b);
      }
      ctx.stroke(); ctx.restore();
    });
    // scale bar
    ctx.strokeStyle = th.text; ctx.lineWidth = 2; const sx = L + pw - 8; ctx.beginPath(); ctx.moveTo(sx, T + 6); ctx.lineTo(sx, T + 6 + lane / 2); ctx.stroke();
    ctx.fillStyle = th.text; ctx.textAlign = "right"; ctx.font = "10px system-ui"; ctx.fillText(`${fmt(scale)} µV`, sx - 5, T + 6 + lane / 4 + 3);
  }, [data, names, fs, t0, t1, scale, highlight]);
  return <canvas ref={ref} className="acad-canvas" style={{ height }} />;
}

/* ------------------------------------------------------------------ spectrum */
export function SpectrumPlot({ curves, fmax, height = 220, markers = [], onPick, log = true, yLabel = "power (µV²/Hz)" }: { curves: { f: number[]; p: number[]; color: string; label?: string; dash?: boolean }[]; fmax: number; height?: number; markers?: { f: number; label: string; color?: string }[]; onPick?: (f: number) => void; log?: boolean; yLabel?: string }) {
  const geo = useRef({ L: 56, w: 0, R: 12 });
  const ref = useCanvas((ctx, w, h) => {
    const th = theme(), L = 56, R = 12, T = 10, B = 34, pw = w - L - R, ph = h - T - B;
    geo.current = { L, w, R };
    let lo = Infinity, hi = -Infinity;
    for (const c of curves) c.f.forEach((f, i) => { if (f <= fmax && f > 0.4) { const v = log ? Math.log10(Math.max(c.p[i], 1e-6)) : c.p[i]; lo = Math.min(lo, v); hi = Math.max(hi, v); } });
    if (!isFinite(lo)) { lo = 0; hi = 1; }
    if (!log) lo = Math.min(lo, 0);
    const pad = (hi - lo) * 0.06 || 1; lo -= log ? pad : 0; hi += pad;
    const X = (f: number) => L + (f / fmax) * pw, Y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * ph;
    ctx.font = "11px system-ui";
    for (const f of niceTicks(0, fmax, 8)) { const x = X(f); ctx.strokeStyle = th.grid; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, T + ph); ctx.stroke(); ctx.fillStyle = th.axis; ctx.textAlign = "center"; ctx.fillText(String(f), x, T + ph + 16); }
    if (log) for (let e = Math.ceil(lo); e <= hi; e++) { const y = Y(e); ctx.strokeStyle = th.grid; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + pw, y); ctx.stroke(); ctx.fillStyle = th.axis; ctx.textAlign = "right"; ctx.fillText(`1e${e}`, L - 6, y + 4); }
    else for (const v of niceTicks(lo, hi, 4)) { const y = Y(v); ctx.strokeStyle = th.grid; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + pw, y); ctx.stroke(); ctx.fillStyle = th.axis; ctx.textAlign = "right"; ctx.fillText(fmt(v), L - 6, y + 4); }
    ctx.fillStyle = th.axis; ctx.textAlign = "center"; ctx.fillText("frequency (Hz)", L + pw / 2, h - 3);
    ctx.save(); ctx.translate(12, T + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yLabel, 0, 0); ctx.restore();
    for (const m of markers) { const x = X(m.f); ctx.fillStyle = (m.color || "#f59e0b") + "22"; ctx.fillRect(x - 3, T, 6, ph); ctx.fillStyle = m.color || "#d97706"; ctx.textAlign = "center"; ctx.font = "600 11px system-ui"; ctx.fillText(m.label, x, T + 12); ctx.font = "11px system-ui"; }
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, pw, ph); ctx.clip();
    for (const c of curves) {
      ctx.strokeStyle = c.color; ctx.lineWidth = 1.6; ctx.setLineDash(c.dash ? [6, 4] : []); ctx.beginPath(); let first = true;
      c.f.forEach((f, i) => { if (f > fmax || f <= 0) return; const v = log ? Math.log10(Math.max(c.p[i], 1e-6)) : c.p[i]; if (first) { ctx.moveTo(X(f), Y(v)); first = false; } else ctx.lineTo(X(f), Y(v)); });
      ctx.stroke();
    }
    ctx.restore(); ctx.setLineDash([]);
  }, [curves, fmax, markers, log]);
  return <canvas ref={ref} className="acad-canvas" style={{ height, cursor: onPick ? "crosshair" : "default" }}
    onClick={(e) => { if (!onPick) return; const g = geo.current, r = e.currentTarget.getBoundingClientRect(); const f = ((e.clientX - r.left - g.L) / (g.w - g.L - g.R)) * fmax; if (f >= 0 && f <= fmax) onPick(f); }} />;
}

/* ------------------------------------------------------------------ heatmap (channels × time) */
export function Heatmap({ data, names, fs, t0, t1, lo, hi, cmap = "viridis", height = 300, onHover }: { data: ArrayLike<number>[]; names: string[]; fs: number; t0: number; t1: number; lo: number; hi: number; cmap?: CmapName; height?: number; onHover?: (info: { ch: number; t: number; v: number } | null) => void }) {
  const geo = useRef({ L: 52, T: 8, pw: 1, ph: 1 });
  const ref = useCanvas((ctx, w, h) => {
    const th = theme(), L = 52, R = 10, T = 8, B = 28, pw = w - L - R, ph = h - T - B, n = data.length;
    geo.current = { L, T, pw, ph };
    const cols = Math.max(1, Math.floor(pw)), img = ctx.createImageData(cols, n), LUT = CMAPS[cmap];
    const i0 = Math.floor(t0 * fs), i1 = Math.ceil(t1 * fs);
    for (let c = 0; c < n; c++) for (let x = 0; x < cols; x++) {
      const a = i0 + Math.floor(((i1 - i0) * x) / cols), b = Math.max(a + 1, i0 + Math.floor(((i1 - i0) * (x + 1)) / cols));
      let best = 0; for (let k = a; k < Math.min(b, data[c].length); k++) if (Math.abs(data[c][k]) > Math.abs(best)) best = data[c][k];
      const t = Math.max(0, Math.min(1, (best - lo) / (hi - lo || 1))), q = Math.round(t * 255) * 3, o = (c * cols + x) * 4;
      img.data[o] = LUT[q]; img.data[o + 1] = LUT[q + 1]; img.data[o + 2] = LUT[q + 2]; img.data[o + 3] = 255;
    }
    const off = document.createElement("canvas"); off.width = cols; off.height = n; off.getContext("2d")!.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(off, L, T, pw, ph);
    ctx.font = "600 11px system-ui"; ctx.fillStyle = th.text; ctx.textAlign = "right";
    names.forEach((nm, c) => ctx.fillText(nm, L - 8, T + (ph / n) * (c + 0.5) + 4));
    ctx.font = "11px system-ui"; ctx.fillStyle = th.axis; ctx.textAlign = "center";
    for (const t of niceTicks(t0, t1, Math.max(3, Math.floor(pw / 90)))) ctx.fillText(fmt(t) + " s", L + ((t - t0) / (t1 - t0)) * pw, h - 8);
  }, [data, names, fs, t0, t1, lo, hi, cmap]);
  return <canvas ref={ref} className="acad-canvas" style={{ height, cursor: "crosshair" }}
    onPointerMove={(e) => { if (!onHover) return; const g = geo.current, r = e.currentTarget.getBoundingClientRect(); const fx = (e.clientX - r.left - g.L) / g.pw, fy = (e.clientY - r.top - g.T) / g.ph; if (fx < 0 || fx > 1 || fy < 0 || fy > 1) { onHover(null); return; } const ch = Math.min(data.length - 1, Math.floor(fy * data.length)); const t = t0 + fx * (t1 - t0); onHover({ ch, t, v: data[ch][Math.min(data[ch].length - 1, Math.round(t * fs))] }); }}
    onPointerLeave={() => onHover?.(null)} />;
}

/* ------------------------------------------------------------------ correlation matrix */
export function Matrix({ m, names, sel, onSel, size = 360 }: { m: number[][]; names: string[]; sel?: [number, number] | null; onSel?: (i: number, j: number) => void; size?: number }) {
  const n = m.length;
  const ref = useCanvas((ctx, w, h) => {
    const th = theme(), L = 44, T = 26, cs = Math.min((w - L - 6) / n, (h - T - 6) / n);
    ctx.font = "600 11px system-ui"; ctx.textAlign = "center";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = m[i][j], x = L + j * cs, y = T + i * cs;
      ctx.fillStyle = cmapCss("rdbu", (v + 1) / 2); ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2);
      if (cs > 30) { ctx.fillStyle = Math.abs(v) > 0.55 ? "#fff" : "#111827"; ctx.fillText(v.toFixed(2), x + cs / 2, y + cs / 2 + 4); }
    }
    if (sel) { const [i, j] = sel; ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3; ctx.strokeRect(L + j * cs + 1, T + i * cs + 1, cs - 2, cs - 2); ctx.strokeRect(L + i * cs + 1, T + j * cs + 1, cs - 2, cs - 2); }
    ctx.fillStyle = th.text;
    names.forEach((nm, i) => { ctx.textAlign = "right"; ctx.fillText(nm, L - 6, T + i * cs + cs / 2 + 4); ctx.textAlign = "center"; ctx.fillText(nm, L + i * cs + cs / 2, T - 8); });
  }, [m, names, sel]);
  return <canvas ref={ref} className="acad-canvas" style={{ height: size, maxWidth: size + 40, cursor: "pointer" }}
    onClick={(e) => { if (!onSel) return; const r = e.currentTarget.getBoundingClientRect(); const w = r.width, h = r.height, L = 44, T = 26, cs = Math.min((w - L - 6) / n, (h - T - 6) / n); const j = Math.floor((e.clientX - r.left - L) / cs), i = Math.floor((e.clientY - r.top - T) / cs); if (i >= 0 && j >= 0 && i < n && j < n) onSel(i, j); }} />;
}

/* ------------------------------------------------------------------ scatter (two channels) */
export function Scatter({ a, b, la, lb, height = 240 }: { a: ArrayLike<number>; b: ArrayLike<number>; la: string; lb: string; height?: number }) {
  const ref = useCanvas((ctx, w, h) => {
    const th = theme(), L = 48, R = 10, T = 10, B = 30, pw = w - L - R, ph = h - T - B;
    let alo = Infinity, ahi = -Infinity, blo = Infinity, bhi = -Infinity;
    for (let i = 0; i < a.length; i++) { alo = Math.min(alo, a[i]); ahi = Math.max(ahi, a[i]); blo = Math.min(blo, b[i]); bhi = Math.max(bhi, b[i]); }
    const X = (v: number) => L + ((v - alo) / (ahi - alo || 1)) * pw, Y = (v: number) => T + (1 - (v - blo) / (bhi - blo || 1)) * ph;
    ctx.fillStyle = "rgba(139,92,246,.28)";
    const step = Math.max(1, Math.floor(a.length / 3000));
    for (let i = 0; i < a.length; i += step) ctx.fillRect(X(a[i]) - 1, Y(b[i]) - 1, 2.2, 2.2);
    ctx.strokeStyle = th.grid; ctx.strokeRect(L, T, pw, ph);
    ctx.fillStyle = th.axis; ctx.font = "11px system-ui"; ctx.textAlign = "center"; ctx.fillText(`${la} (µV)`, L + pw / 2, h - 6);
    ctx.save(); ctx.translate(12, T + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(`${lb} (µV)`, 0, 0); ctx.restore();
  }, [a, b, la, lb]);
  return <canvas ref={ref} className="acad-canvas" style={{ height }} />;
}

/* ------------------------------------------------------------------ topomap */
export function Topomap({ names, values, lo, hi, size = 220, cmap = "rdbu", label, showNames = true }: { names: string[]; values: number[]; lo: number; hi: number; size?: number; cmap?: CmapName; label?: string; showNames?: boolean }) {
  const ref = useCanvas((ctx, w, h) => {
    const th = theme(), S = Math.min(w, h - (label ? 18 : 0)), cx = w / 2, cy = (label ? 16 : 0) + S / 2, r = S * 0.42;
    const pts = names.map((n, i) => ({ p: posOf(n), v: values[i], n })).filter((x) => x.p) as { p: [number, number]; v: number; n: string }[];
    if (label) { ctx.fillStyle = th.text; ctx.font = "600 12px system-ui"; ctx.textAlign = "center"; ctx.fillText(label, cx, 12); }
    // nose + ears
    ctx.strokeStyle = th.axis; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx - r * 0.12, cy - r * 0.99); ctx.lineTo(cx, cy - r * 1.13); ctx.lineTo(cx + r * 0.12, cy - r * 0.99); ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * r * 1.02, cy, r * 0.06, r * 0.18, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (pts.length >= 2) {
      const N = 72, img = ctx.createImageData(N, N), L = CMAPS[cmap];
      for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
        const u = (xx / (N - 1)) * 2 - 1, v = 1 - (yy / (N - 1)) * 2, o = (yy * N + xx) * 4;
        if (u * u + v * v > 1) { img.data[o + 3] = 0; continue; }
        let sw = 0, sv = 0, exact = NaN;
        for (const q of pts) { const d2 = (q.p[0] / 0.98 - u) ** 2 + (q.p[1] / 0.98 - v) ** 2; if (d2 < 1e-6) { exact = q.v; break; } const wgt = 1 / (d2 * d2); sw += wgt; sv += wgt * q.v; }
        const val = isNaN(exact) ? sv / sw : exact, t = Math.max(0, Math.min(1, (val - lo) / (hi - lo || 1))), k = Math.round(t * 255) * 3;
        img.data[o] = L[k]; img.data[o + 1] = L[k + 1]; img.data[o + 2] = L[k + 2]; img.data[o + 3] = 255;
      }
      const off = document.createElement("canvas"); off.width = N; off.height = N; off.getContext("2d")!.putImageData(img, 0, 0);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, cx - r, cy - r, 2 * r, 2 * r); ctx.restore();
    }
    ctx.strokeStyle = th.text; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    for (const q of pts) {
      const x = cx + (q.p[0] / 0.98) * r, y = cy - (q.p[1] / 0.98) * r;
      ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      if (showNames && S > 150) { ctx.fillStyle = "#111827"; ctx.font = "600 10px system-ui"; ctx.textAlign = "center"; ctx.fillText(q.n, x, y - 6); }
    }
  }, [names, values, lo, hi, cmap, label, showNames]);
  return <canvas ref={ref} className="acad-canvas" style={{ height: size + (label ? 18 : 0), maxWidth: size + 30 }} />;
}

/* ------------------------------------------------------------------ 3-D landscape (time × channel × amplitude) */
export function Landscape({ data, names, fs, t0, t1, lo, hi, height = 380, autoRotate = true, mode = "points", onSpin }: { data: ArrayLike<number>[]; names: string[]; fs: number; t0: number; t1: number; lo: number; hi: number; height?: number; autoRotate?: boolean; mode?: "points" | "ribbons"; onSpin?: () => void }) {
  const rot = useRef({ yaw: -0.75, pitch: 0.55, dragging: false, x: 0, y: 0 });
  const [frame, force] = useState(0);
  useEffect(() => {
    if (!autoRotate) return;
    let raf = 0, last = performance.now();
    const tick = (t: number) => { if (!rot.current.dragging) { rot.current.yaw += (t - last) * 0.00012; force((v) => v + 1); } last = t; raf = requestAnimationFrame(tick); };
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoRotate]);
  const ref = useCanvas((ctx, w, h) => {
    const th = theme(), { yaw, pitch } = rot.current, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const sc = Math.min(w, h) * 0.38, ox = w / 2, oy = h / 2 + 10;
    const P = (x: number, y: number, z: number) => { const x1 = x * cyw - y * syw, y1 = x * syw + y * cyw; const y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp; return [ox + x1 * sc * 1.25, oy - z2 * sc, y2] as const; };
    // axes box
    ctx.strokeStyle = th.grid; ctx.lineWidth = 1;
    const box = [[-1, -1, -0.6], [1, -1, -0.6], [1, 1, -0.6], [-1, 1, -0.6]];
    ctx.beginPath(); box.forEach((b, i) => { const [x, y] = P(b[0], b[1], b[2]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); ctx.stroke();
    const n = data.length, i0 = Math.floor(t0 * fs), i1 = Math.min(data[0].length - 1, Math.ceil(t1 * fs)), cols = 160, step = Math.max(1, Math.floor((i1 - i0) / cols));
    const pts: { x: number; y: number; d: number; c: string }[] = [];
    for (let c = 0; c < n; c++) {
      const yy = n === 1 ? 0 : -1 + (2 * c) / (n - 1);
      const line: [number, number][] = [];
      for (let i = i0; i <= i1; i += step) {
        const xx = -1 + (2 * (i - i0)) / Math.max(1, i1 - i0), v = data[c][i], t = Math.max(0, Math.min(1, (v - lo) / (hi - lo || 1)));
        const [sx, sy, d] = P(xx, yy, -0.6 + t * 1.2);
        if (mode === "points") pts.push({ x: sx, y: sy, d, c: cmapCss("viridis", t) }); else line.push([sx, sy]);
      }
      if (mode === "ribbons") { ctx.strokeStyle = CH_COLORS[c % CH_COLORS.length]; ctx.lineWidth = 1.3; ctx.beginPath(); line.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
      const [lx, ly] = P(1.12, yy, -0.6); ctx.fillStyle = th.text; ctx.font = "600 11px system-ui"; ctx.textAlign = "left"; ctx.fillText(names[c], lx, ly);
    }
    if (mode === "points") { pts.sort((a, b) => a.d - b.d); for (const p of pts) { ctx.fillStyle = p.c; ctx.fillRect(p.x - 1.6, p.y - 1.6, 3.2, 3.2); } }
    const [ax, ay] = P(0, -1.25, -0.6); ctx.fillStyle = th.axis; ctx.font = "11px system-ui"; ctx.textAlign = "center"; ctx.fillText("time →", ax, ay + 8);
  }, [data, names, fs, t0, t1, lo, hi, mode, frame]);
  return <canvas ref={ref} className="acad-canvas" style={{ height, cursor: "grab", touchAction: "none" }}
    onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); rot.current.dragging = true; rot.current.x = e.clientX; rot.current.y = e.clientY; onSpin?.(); }}
    onPointerMove={(e) => { const r = rot.current; if (!r.dragging) return; r.yaw += (e.clientX - r.x) * 0.008; r.pitch = Math.max(-0.2, Math.min(1.3, r.pitch + (e.clientY - r.y) * 0.006)); r.x = e.clientX; r.y = e.clientY; force((v) => v + 1); }}
    onPointerUp={() => { rot.current.dragging = false; }} />;
}
