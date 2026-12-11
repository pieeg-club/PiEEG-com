/** Tiny synthetic signal generator + canvas painter for the Setup Finder "scope". */
import type { Signal } from "./finder-logic";

export const SIGNAL_COLORS: Record<Signal, string> = {
  EEG: "#00bad6",
  EMG: "#ff9a4d",
  ECG: "#ff7a92",
  EOG: "#a78bfa",
};

const hash = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
// smooth value noise in [-1, 1]
const vnoise = (t: number) => {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return (hash(i) * (1 - u) + hash(i + 1) * u) * 2 - 1;
};
const gauss = (x: number, mu: number, sd: number) => Math.exp(-((x - mu) ** 2) / (2 * sd * sd));

/** Sample one signal at time t (seconds). Output roughly in [-1, 1]. */
export function sample(sig: Signal, t: number): number {
  switch (sig) {
    case "EEG":
      return 0.42 * Math.sin(2 * Math.PI * 10 * t) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.35 * t)) + 0.22 * Math.sin(2 * Math.PI * 5.7 * t + 1.3) + 0.25 * vnoise(t * 40);
    case "EMG": {
      const env = Math.max(0, Math.sin(2 * Math.PI * 0.45 * t)) ** 3;
      return (hash(Math.floor(t * 900)) * 2 - 1) * (0.06 + 0.85 * env);
    }
    case "ECG": {
      const ph = (t % 0.92) / 0.92;
      return 0.12 * gauss(ph, 0.18, 0.025) - 0.12 * gauss(ph, 0.3, 0.008) + 0.95 * gauss(ph, 0.33, 0.009) - 0.25 * gauss(ph, 0.36, 0.01) + 0.28 * gauss(ph, 0.6, 0.05) - 0.35 + 0.02 * vnoise(t * 30);
    }
    case "EOG": {
      const ph = t % 2.6;
      return 0.85 * gauss(ph, 1.2, 0.07) + 0.35 * Math.tanh(3 * Math.sin(2 * Math.PI * 0.18 * t)) - 0.25 + 0.03 * vnoise(t * 20);
    }
  }
}

/** Draw the given signals as stacked traces scrolling right-to-left. */
export function paint(ctx: CanvasRenderingContext2D, w: number, h: number, sigs: Signal[], t: number, opts: { grid?: boolean; line?: number } = {}) {
  ctx.clearRect(0, 0, w, h);
  if (opts.grid) {
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }
  }
  const rows = sigs.length || 1;
  const rowH = h / rows;
  const pxPerSec = Math.max(90, w / 3.2);
  (sigs.length ? sigs : (["EEG"] as Signal[])).forEach((sig, r) => {
    const mid = rowH * (r + 0.5);
    const amp = rowH * 0.38;
    ctx.strokeStyle = SIGNAL_COLORS[sig];
    ctx.globalAlpha = sigs.length ? 1 : 0.35;
    ctx.lineWidth = opts.line ?? 1.6;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let x = 0; x <= w; x += 1) {
      const y = mid - amp * sample(sig, t - (w - x) / pxPerSec);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // glowing head of the trace
    const yh = mid - amp * sample(sig, t);
    ctx.fillStyle = SIGNAL_COLORS[sig];
    ctx.beginPath();
    ctx.arc(w - 2, yh, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

/**
 * Banner trace: one scrolling line that cycles brain → muscle → heart, each run in its own colour,
 * fading out on the left. `speed` < 1 plays it in slow motion.
 */
export const BANNER_SIGNALS: { id: Signal; label: string }[] = [
  { id: "EEG", label: "EEG · brain" },
  { id: "EMG", label: "EMG · muscle" },
  { id: "ECG", label: "ECG · heart" },
];
const BANNER_PER = 3.2; // signal-seconds per type

export function bannerIndex(t: number): number {
  return Math.floor(Math.max(0, t) / BANNER_PER) % BANNER_SIGNALS.length;
}

export function paintBanner(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.clearRect(0, 0, w, h);
  const visible = 2.4; // seconds of signal across the width
  const pps = w / visible, amp = h * 0.4;
  let run = -1, ye = h / 2;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  for (let px = 0; px <= w; px++) {
    const tt = t - (w - px) / pps;
    const k = bannerIndex(tt);
    const sig = BANNER_SIGNALS[k].id;
    const y = h / 2 - amp * (sig === "EMG" ? sample(sig, tt) * 1.05 : sample(sig, tt));
    if (k !== run) {
      if (run >= 0) {
        ctx.lineTo(px, y);
        ctx.stroke();
      }
      run = k;
      ctx.strokeStyle = SIGNAL_COLORS[sig];
      ctx.shadowColor = SIGNAL_COLORS[sig];
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(px, y);
    } else ctx.lineTo(px, y);
    ye = y;
  }
  ctx.stroke();
  // fade the old end on the left
  ctx.shadowBlur = 0;
  ctx.globalCompositeOperation = "destination-out";
  const fade = ctx.createLinearGradient(0, 0, w * 0.3, 0);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w * 0.3, h);
  ctx.globalCompositeOperation = "source-over";
  // glowing pen
  ctx.shadowColor = SIGNAL_COLORS[BANNER_SIGNALS[bannerIndex(t)].id];
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#e6fbff";
  ctx.beginPath();
  ctx.arc(w - 3, ye, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}
