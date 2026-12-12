/**
 * Small DSP toolkit for the PiEEG Academy (runs in the browser, no dependencies).
 * Butterworth filters are built as cascades of second-order sections (bilinear transform,
 * RBJ biquads with Butterworth Q values), so they match scipy.signal.butter in magnitude.
 */

export type Biquad = { b0: number; b1: number; b2: number; a1: number; a2: number };

function lpBiquad(fc: number, fs: number, q: number): Biquad {
  const w = (2 * Math.PI * fc) / fs, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), a0 = 1 + al;
  return { b0: (1 - c) / 2 / a0, b1: (1 - c) / a0, b2: (1 - c) / 2 / a0, a1: (-2 * c) / a0, a2: (1 - al) / a0 };
}
function hpBiquad(fc: number, fs: number, q: number): Biquad {
  const w = (2 * Math.PI * fc) / fs, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), a0 = 1 + al;
  return { b0: (1 + c) / 2 / a0, b1: -(1 + c) / a0, b2: (1 + c) / 2 / a0, a1: (-2 * c) / a0, a2: (1 - al) / a0 };
}
function firstOrder(fc: number, fs: number, type: "low" | "high"): Biquad {
  const k = Math.tan((Math.PI * fc) / fs), a1 = (k - 1) / (k + 1);
  return type === "low"
    ? { b0: k / (1 + k), b1: k / (1 + k), b2: 0, a1, a2: 0 }
    : { b0: 1 / (1 + k), b1: -1 / (1 + k), b2: 0, a1, a2: 0 };
}

/** Butterworth low- or high-pass of any order as second-order sections. */
export function butter(order: number, fc: number, fs: number, type: "low" | "high"): Biquad[] {
  const n = Math.max(1, Math.round(order));
  const fcc = Math.min(Math.max(fc, 1e-3), fs * 0.499);
  const out: Biquad[] = [];
  for (let k = 1; k <= Math.floor(n / 2); k++) {
    // pole angle from the negative real axis: (2k-1)π/2n for even orders, kπ/n for odd orders
    const th = n % 2 === 0 ? ((2 * k - 1) * Math.PI) / (2 * n) : (k * Math.PI) / n;
    const q = 1 / (2 * Math.cos(th));
    out.push(type === "low" ? lpBiquad(fcc, fs, q) : hpBiquad(fcc, fs, q));
  }
  if (n % 2 === 1) out.push(firstOrder(fcc, fs, type));
  return out;
}

/** Notch (band-stop) at f0 with quality factor q. */
export function notch(f0: number, fs: number, q = 30): Biquad[] {
  const w = (2 * Math.PI * f0) / fs, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), a0 = 1 + al;
  return [{ b0: 1 / a0, b1: (-2 * c) / a0, b2: 1 / a0, a1: (-2 * c) / a0, a2: (1 - al) / a0 }];
}

/** Causal filtering (like scipy.signal.lfilter), direct form II transposed.
 *  steady = true starts from the steady state of x[0] (used inside filtfilt, like lfilter_zi);
 *  steady = false starts from rest, exactly like the notebook's signal.lfilter(b, a, x). */
export function sosfilt(sos: Biquad[], x: Float64Array | number[], steady = true): Float64Array {
  let y = Float64Array.from(x);
  for (const f of sos) {
    const out = new Float64Array(y.length);
    // steady-state initial conditions for a constant input equal to y[0]
    const dc = (f.b0 + f.b1 + f.b2) / (1 + f.a1 + f.a2);
    const x0 = y[0] ?? 0, y0 = dc * x0;
    let z1 = y0 - f.b0 * x0, z2 = f.b2 * x0 - f.a2 * y0;
    if (!steady || !isFinite(z1) || !isFinite(z2)) { z1 = 0; z2 = 0; }
    for (let i = 0; i < y.length; i++) {
      const xi = y[i], yi = f.b0 * xi + z1;
      z1 = f.b1 * xi - f.a1 * yi + z2;
      z2 = f.b2 * xi - f.a2 * yi;
      out[i] = yi;
    }
    y = out;
  }
  return y;
}

/** Zero-phase filtering (like scipy.signal.filtfilt) with odd-reflection padding.
 *  Default padlen = 3 × (filter order + 1), the same as scipy's filtfilt(b, a, x). */
export function filtfilt(sos: Biquad[], x: Float64Array | number[], padlen?: number): Float64Array {
  const n = x.length;
  if (n < 4) return Float64Array.from(x);
  const order = sos.reduce((s, f) => s + (f.b2 === 0 && f.a2 === 0 ? 1 : 2), 0);
  const pad = Math.min(n - 1, padlen ?? 3 * (order + 1));
  const ext = new Float64Array(n + 2 * pad);
  for (let i = 0; i < pad; i++) ext[i] = 2 * x[0] - x[pad - i];
  for (let i = 0; i < n; i++) ext[pad + i] = x[i];
  for (let i = 0; i < pad; i++) ext[pad + n + i] = 2 * x[n - 1] - x[n - 2 - i];
  const f = sosfilt(sos, ext);
  f.reverse();
  const b = sosfilt(sos, f);
  b.reverse();
  return b.slice(pad, pad + n);
}

/** |H(f)| of a cascade, for frequencies in Hz. */
export function freqResponse(sos: Biquad[], fs: number, freqs: number[]): number[] {
  return freqs.map((f) => {
    const w = (2 * Math.PI * f) / fs;
    let mag = 1;
    for (const s of sos) {
      const cr = Math.cos(w), ci = -Math.sin(w), c2r = Math.cos(2 * w), c2i = -Math.sin(2 * w);
      const nr = s.b0 + s.b1 * cr + s.b2 * c2r, ni = s.b1 * ci + s.b2 * c2i;
      const dr = 1 + s.a1 * cr + s.a2 * c2r, di = s.a1 * ci + s.a2 * c2i;
      mag *= Math.hypot(nr, ni) / Math.hypot(dr, di);
    }
    return mag;
  });
}

/** In-place radix-2 FFT. */
export function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ar = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const ai = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k + len / 2] = re[i + k] - ar; im[i + k + len / 2] = im[i + k] - ai;
        re[i + k] += ar; im[i + k] += ai;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

/** Welch power spectral density (µV²/Hz), Hann window, 50 % overlap. */
export function welch(x: Float64Array | number[], fs: number, nseg = 512): { f: number[]; p: number[] } {
  let n = 1;
  while (n * 2 <= Math.min(nseg, x.length)) n *= 2;
  const win = new Float64Array(n);
  let wss = 0;
  for (let i = 0; i < n; i++) { win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)); wss += win[i] * win[i]; }
  const acc = new Float64Array(n / 2 + 1);
  let segs = 0;
  for (let s = 0; s + n <= x.length; s += n / 2) {
    let mean = 0;
    for (let i = 0; i < n; i++) mean += x[s + i];
    mean /= n;
    const re = new Float64Array(n), im = new Float64Array(n);
    for (let i = 0; i < n; i++) re[i] = (x[s + i] - mean) * win[i];
    fft(re, im);
    for (let k = 0; k <= n / 2; k++) acc[k] += (re[k] * re[k] + im[k] * im[k]) / (fs * wss) * (k === 0 || k === n / 2 ? 1 : 2);
    segs++;
  }
  const f: number[] = [], p: number[] = [];
  for (let k = 0; k <= n / 2; k++) { f.push((k * fs) / n); p.push(acc[k] / Math.max(1, segs)); }
  return { f, p };
}

export function bandPower(x: Float64Array | number[], fs: number, lo: number, hi: number): number {
  const { f, p } = welch(x, fs, 256);
  let s = 0;
  for (let i = 0; i < f.length; i++) if (f[i] >= lo && f[i] < hi) s += p[i] * (f[1] - f[0]);
  return s;
}

export function mean(x: ArrayLike<number>) { let s = 0; for (let i = 0; i < x.length; i++) s += x[i]; return s / Math.max(1, x.length); }
export function std(x: ArrayLike<number>) { const m = mean(x); let s = 0; for (let i = 0; i < x.length; i++) s += (x[i] - m) ** 2; return Math.sqrt(s / Math.max(1, x.length)); }
export function robustStd(x: ArrayLike<number>) {
  const a = Array.from(x).sort((p, q) => p - q), med = a[Math.floor(a.length / 2)];
  const dev = a.map((v) => Math.abs(v - med)).sort((p, q) => p - q);
  return 1.4826 * dev[Math.floor(dev.length / 2)];
}
export function pearson(a: ArrayLike<number>, b: ArrayLike<number>) {
  const ma = mean(a), mb = mean(b);
  let sab = 0, saa = 0, sbb = 0;
  for (let i = 0; i < a.length; i++) { const da = a[i] - ma, db = b[i] - mb; sab += da * db; saa += da * da; sbb += db * db; }
  return sab / Math.sqrt(saa * sbb || 1);
}
export function percentile(x: ArrayLike<number>, p: number) {
  const a = Array.from(x).sort((u, v) => u - v);
  return a[Math.min(a.length - 1, Math.max(0, Math.round((p / 100) * (a.length - 1))))];
}

/** Bandpass chain exactly like the course notebook: high-pass (zero-phase) then low-pass (causal or zero-phase). */
export type FilterSettings = { hp: number; lp: number; hpOrder: number; lpOrder: number; notch: 0 | 50 | 60; zeroPhaseLp: boolean };
export const NOTEBOOK_FILTER: FilterSettings = { hp: 1, lp: 25, hpOrder: 5, lpOrder: 4, notch: 0, zeroPhaseLp: false };

export function applyFilter(x: Float64Array, fs: number, s: FilterSettings): Float64Array {
  const m = mean(x);
  let y: Float64Array = Float64Array.from(x, (v) => v - m);
  if (s.hp > 0) y = filtfilt(butter(s.hpOrder, s.hp, fs, "high"), y);
  if (s.notch) y = filtfilt(notch(s.notch, fs, 30), y);
  if (s.lp > 0 && s.lp < fs / 2) y = s.zeroPhaseLp ? filtfilt(butter(s.lpOrder, s.lp, fs, "low"), y) : sosfilt(butter(s.lpOrder, s.lp, fs, "low"), y, false);
  return y;
}
export function filterSos(fs: number, s: FilterSettings): Biquad[] {
  const out: Biquad[] = [];
  if (s.hp > 0) out.push(...butter(s.hpOrder, s.hp, fs, "high"));
  if (s.notch) out.push(...notch(s.notch, fs, 30));
  if (s.lp > 0 && s.lp < fs / 2) out.push(...butter(s.lpOrder, s.lp, fs, "low"));
  return out;
}
