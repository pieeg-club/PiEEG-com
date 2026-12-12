/* Live biosignal simulators for the "Body signals in action" lesson.
   The models match the Python scripts shown next to the demo
   (ecg_heart_rate.py, emg_robot.py, eeg_focus_bci.py), sample by sample. */

export type SceneId = "heart" | "arm" | "head";
export type Action = { id: string; label: string; note: string };
export type Scene = { id: SceneId; tab: string; title: string; rows: string[]; caption: string; color: string; actions: Action[]; script: string; varName: string };

export const SCENES: Record<SceneId, Scene> = {
  heart: {
    id: "heart", tab: "Heart → BPM", title: "Heart rate from ECG", rows: ["Lead I", "Lead II", "Lead III"], color: "#ef4444",
    caption: "Three electrodes on the chest (right arm RA, left arm LA, left leg LL) give three ECG leads.",
    script: "ecg_heart_rate.py", varName: "SCENARIO",
    actions: [
      { id: "rest", label: "Rest", note: "Calm heartbeat, about 62 bpm." },
      { id: "walk", label: "Walk", note: "Heart rate climbs with effort; steps make the baseline wander." },
      { id: "sprint", label: "Sprint", note: "High effort: the beats bunch up and muscle noise appears." },
      { id: "breathe", label: "Slow breath", note: "Heart rate swings with each breath: heart-rate variability." },
    ],
  },
  arm: {
    id: "arm", tab: "Muscle → robot", title: "Robot control from EMG", rows: ["Ch1", "Ch2", "Ch3", "Ch4", "Ch5", "Ch6", "Ch7", "Ch8"], color: "#f59e0b",
    caption: "A band of 8 electrodes around the forearm reads the muscles that move your hand.",
    script: "emg_robot.py", varName: "ACTION",
    actions: [
      { id: "rest", label: "Rest", note: "Hand relaxed: the gripper stays open." },
      { id: "fist", label: "Make a fist", note: "Flexors on the palm side fire: the gripper closes." },
      { id: "up", label: "Wrist up", note: "Extensors on the back of the arm: the arm lifts." },
      { id: "down", label: "Wrist down", note: "Flexors only: the arm lowers." },
      { id: "pinch", label: "Pinch", note: "A small, local pattern: a fine grip." },
    ],
  },
  head: {
    id: "head", tab: "Brain → focus & BCI", title: "Focus and BCI commands from EEG", rows: ["Fp1", "Fp2", "C3", "C4", "P3", "P4", "O1", "O2"], color: "#06b6d4",
    caption: "Electrodes in a cap over the head read brain rhythms a few microvolts tall.",
    script: "eeg_focus_bci.py", varName: "STATE",
    actions: [
      { id: "open", label: "Eyes open", note: "Busy, low-amplitude EEG everywhere." },
      { id: "closed", label: "Close eyes", note: "Alpha (10 Hz) grows at the back of the head: O1, O2." },
      { id: "focus", label: "Focus hard", note: "Beta (20 Hz) rises over the front: a focus score for games." },
      { id: "blink", label: "Blink", note: "Blinks make big spikes on Fp1 / Fp2 only." },
      { id: "left", label: "Imagine left hand", note: "The mu rhythm over C4 drops (right brain): a BCI “left” command." },
      { id: "right", label: "Imagine right hand", note: "The mu rhythm over C3 drops (left brain): “right”." },
    ],
  },
};

/* ------------------------------------------------------------ helpers */
const TAU = Math.PI * 2;
function gauss() { let u = 0, v = 0; while (u === 0) u = Math.random(); while (v === 0) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
const bump = (x: number, w: number) => Math.exp(-0.5 * (x / w) * (x / w));

/** Ring buffer of multichannel samples; n = total samples ever pushed. */
export class Ring {
  data: Float32Array[]; n = 0;
  constructor(public nch: number, public size: number) { this.data = Array.from({ length: nch }, () => new Float32Array(size)); }
  push(ch: number, v: number) { this.data[ch][this.n % this.size] = v; }
  next() { this.n++; }
  /** value of sample index i (absolute); NaN if too old */
  at(ch: number, i: number) { if (i < 0 || i >= this.n || i < this.n - this.size) return NaN; return this.data[ch][i % this.size]; }
}

export interface Sim { fs: number; t: number; ring: Ring; setAction(id: string): void; advance(dt: number): void }

/* ------------------------------------------------------------ ECG */
const BPM: Record<string, number> = { rest: 62, walk: 88, sprint: 148, breathe: 70 };
const WANDER: Record<string, [number, number]> = { rest: [0.02, 0.2], walk: [0.15, 1.8], sprint: [0.3, 2.7], breathe: [0.06, 0.1] };
const LEAD = [0.65, 1, 0.4];

export class HeartSim implements Sim {
  fs = 250; t = 0; ring = new Ring(3, 250 * 8); action = "rest";
  bpm = 62; beats: number[] = []; nextBeat = 0.3; afterNext = 0; wanderA = 0.02; wanderF = 0.2; phase = 0; muscle = 0.01;
  constructor() { this.afterNext = this.nextBeat + 60 / this.bpm; }
  setAction(id: string) { this.action = id; }
  private rr(at: number) {
    let rr = 60 / this.bpm;
    if (this.action === "breathe") rr *= 1 - 0.12 * Math.sin(TAU * 0.1 * at);
    return rr * (1 + 0.02 * gauss());
  }
  advance(dt: number) {
    const k = Math.round((this.t + dt) * this.fs) - this.ring.n;
    const [wa, wf] = WANDER[this.action];
    for (let s = 0; s < k; s++) {
      const ts = this.ring.n / this.fs;
      // heart rate glides toward the target (about 1 s), like a real heart
      this.bpm += (BPM[this.action] - this.bpm) * (1 / (this.fs * 1.0));
      this.wanderA += (wa - this.wanderA) * 0.002; this.wanderF += (wf - this.wanderF) * 0.002;
      this.muscle += ((this.action === "sprint" ? 0.05 : 0.01) - this.muscle) * 0.002;
      this.phase += TAU * this.wanderF / this.fs;
      if (ts >= this.nextBeat) { this.beats.push(this.nextBeat); if (this.beats.length > 40) this.beats.shift(); this.nextBeat = this.afterNext; this.afterNext = this.nextBeat + this.rr(this.nextBeat); }
      let h = 0;
      const cand = [this.beats[this.beats.length - 2], this.beats[this.beats.length - 1], this.nextBeat];
      for (let i = 0; i < cand.length; i++) {
        const bt = cand[i]; if (bt === undefined) continue;
        const rr = i < cand.length - 1 ? (cand[i + 1] ?? bt + 1) - bt : this.afterNext - bt;
        const sq = Math.sqrt(Math.max(0.25, rr)), d = ts - bt;
        h += 0.15 * bump(d + 0.2 * sq, 0.025) - 0.12 * bump(d + 0.03, 0.01) + 1.2 * bump(d, 0.012) - 0.25 * bump(d - 0.03, 0.012) + 0.3 * bump(d - 0.28 * sq, 0.05 * sq);
      }
      for (let c = 0; c < 3; c++) this.ring.push(c, LEAD[c] * h + this.wanderA * Math.sin(this.phase + c * 0.7) + this.muscle * gauss());
      this.ring.next();
    }
    this.t += dt;
  }
  /** Heart rate from the last 5 R-R intervals (60 / mean RR), like a heart-rate monitor.
   *  Variation = spread of the last 10 intervals (in ms). */
  measured() {
    const past = this.beats.filter((b) => b <= this.t);
    if (past.length < 3) return { bpm: 0, hrv: 0, beats: past };
    const rr = past.slice(1).map((b, i) => b - past[i]);
    const last = rr.slice(-5), m = last.reduce((a, b) => a + b, 0) / last.length;
    const ten = rr.slice(-10), m10 = ten.reduce((a, b) => a + b, 0) / ten.length;
    const sd = Math.sqrt(ten.reduce((a, b) => a + (b - m10) ** 2, 0) / ten.length);
    return { bpm: 60 / m, hrv: sd * 1000, beats: past };
  }
}

/* ------------------------------------------------------------ EMG */
export const EMG_PATTERNS: Record<string, number[]> = {
  rest: [0, 0, 0, 0, 0, 0, 0, 0],
  fist: [0.9, 1, 0.85, 0.5, 0.35, 0.4, 0.6, 0.8],
  up: [0.15, 0.1, 0.2, 0.7, 1, 0.9, 0.35, 0.2],
  down: [0.85, 0.7, 0.4, 0.15, 0.1, 0.15, 0.45, 0.9],
  pinch: [0.25, 0.75, 0.4, 0.1, 0.15, 0.2, 0.1, 0.2],
};
export const EMG_COMMAND: Record<string, string> = { rest: "Gripper open", fist: "Gripper CLOSE", up: "Arm UP", down: "Arm DOWN", pinch: "Fine grip" };

export class ArmSim implements Sim {
  fs = 1000; t = 0; ring = new Ring(8, 1000 * 6); env = new Ring(8, 1000 * 6); action = "rest";
  effort = new Float64Array(8); ms = new Float64Array(8);
  setAction(id: string) { this.action = id; }
  advance(dt: number) {
    const k = Math.round((this.t + dt) * this.fs) - this.ring.n;
    const w = EMG_PATTERNS[this.action], a = 1 / (0.08 * this.fs), e = 1 / (0.075 * this.fs);
    for (let s = 0; s < k; s++) {
      const ts = this.ring.n / this.fs;
      for (let c = 0; c < 8; c++) {
        this.effort[c] += (w[c] - this.effort[c]) * a;
        const v = (0.015 + 0.6 * this.effort[c] * (1 + 0.15 * Math.sin(TAU * 0.7 * ts + c))) * gauss();
        this.ms[c] += (v * v - this.ms[c]) * e;      // running mean square (about 150 ms)
        this.ring.push(c, v); this.env.push(c, Math.sqrt(this.ms[c]));
      }
      this.ring.next(); this.env.next();
    }
    this.t += dt;
  }
  rms() { return Array.from(this.ms, (m) => Math.sqrt(m)); }
  /** Compare the 8-channel pattern with each template (cosine similarity), like the Python script. */
  classify() {
    const r = this.rms(), level = Math.max(...r);
    if (level < 0.05) return { id: "rest", level, scores: {} as Record<string, number> };
    const norm = Math.hypot(...r), scores: Record<string, number> = {};
    let best = "fist", bs = -1;
    for (const [k, v] of Object.entries(EMG_PATTERNS)) {
      if (k === "rest") continue;
      const s = v.reduce((acc, x, i) => acc + x * r[i], 0) / (norm * Math.hypot(...v));
      scores[k] = s; if (s > bs) { bs = s; best = k; }
    }
    return { id: best, level, scores };
  }
}

/* ------------------------------------------------------------ EEG */
const ALPHA: Record<string, number[]> = { open: [2, 2, 3, 3, 4, 4, 6, 6], closed: [4, 4, 7, 7, 14, 14, 24, 24], focus: [1.5, 1.5, 2, 2, 2.5, 2.5, 3, 3] };
const BETA: Record<string, number[]> = { open: [4, 4, 3, 3, 2, 2, 2, 2], focus: [10, 10, 7, 7, 4, 4, 3, 3] };
const MU: Record<string, [number, number]> = { open: [8, 8], left: [8, 1.5], right: [1.5, 8] };
const BG_F = Array.from({ length: 30 }, (_, i) => i + 1);

export class HeadSim implements Sim {
  fs = 250; t = 0; ring = new Ring(8, 250 * 8); action = "open";
  ph = Array.from({ length: 8 }, () => BG_F.map(() => Math.random() * TAU));
  pa = Array.from({ length: 8 }, () => Math.random() * TAU); pb = Array.from({ length: 8 }, () => Math.random() * TAU);
  alpha = [...ALPHA.open]; beta = [...BETA.open]; mu: [number, number] = [8, 8];
  blinks: number[] = []; nextBlink = 0;
  setAction(id: string) { this.action = id; if (id === "blink") this.nextBlink = this.t + 0.4; }
  advance(dt: number) {
    const k = Math.round((this.t + dt) * this.fs) - this.ring.n;
    const A = ALPHA[this.action] ?? ALPHA.open, B = BETA[this.action] ?? BETA.open, M = MU[this.action] ?? MU.open;
    const sm = 1 / (this.fs * 0.5);
    for (let s = 0; s < k; s++) {
      const ts = this.ring.n / this.fs;
      if (this.action === "blink" && ts + 0.3 >= this.nextBlink) { this.blinks.push(this.nextBlink); this.nextBlink += 1.4 + Math.random() * 0.5; if (this.blinks.length > 12) this.blinks.shift(); }
      let blink = 0; for (const bt of this.blinks) if (Math.abs(ts - bt) < 0.4) blink += 120 * bump(ts - bt, 0.08);
      this.mu[0] += (M[0] - this.mu[0]) * sm; this.mu[1] += (M[1] - this.mu[1]) * sm;
      for (let c = 0; c < 8; c++) {
        this.alpha[c] += (A[c] - this.alpha[c]) * sm; this.beta[c] += (B[c] - this.beta[c]) * sm;
        let v = 0; const ph = this.ph[c];
        for (let i = 0; i < BG_F.length; i++) v += (6 / Math.pow(BG_F[i], 0.9)) * Math.sin(TAU * BG_F[i] * ts + ph[i]);
        const wob = 1 + 0.3 * Math.sin(TAU * 0.3 * ts + c);
        v += this.alpha[c] * wob * Math.sin(TAU * 10 * ts + this.pa[c]) + this.beta[c] * wob * Math.sin(TAU * 20 * ts + this.pb[c]);
        if (c === 2) v += this.mu[0] * Math.sin(TAU * 11 * ts);
        if (c === 3) v += this.mu[1] * Math.sin(TAU * 11 * ts + 1);
        v += 1.5 * gauss();
        if (c < 2) v += blink; else if (c < 4) v += 0.1 * blink;
        this.ring.push(c, v);
      }
      this.ring.next();
    }
    this.t += dt;
  }
  eyesClosed() {
    if (this.action === "closed") return true;
    return this.blinks.some((b) => Math.abs(this.t - b) < 0.1);
  }
  /** Amplitude (µV) of a sine at f over the last `sec` seconds (Goertzel). */
  amp(ch: number, f: number, sec = 2) {
    const N = Math.round(sec * this.fs), i0 = this.ring.n - N;
    if (i0 < 0) return 0;
    let re = 0, im = 0;
    for (let i = 0; i < N; i++) { const v = this.ring.at(ch, i0 + i), a = (TAU * f * (i0 + i)) / this.fs; re += v * Math.cos(a); im -= v * Math.sin(a); }
    return (2 * Math.hypot(re, im)) / N;
  }
  /** Features and the same simple rules as eeg_focus_bci.py, in amplitude units. */
  features() {
    const alphaO = (this.amp(6, 10) + this.amp(7, 10)) / 2;
    const betaF = (this.amp(0, 20) + this.amp(1, 20)) / 2;
    const muC3 = this.amp(2, 11), muC4 = this.amp(3, 11);
    let peak = 0; for (let i = this.ring.n - 2 * this.fs; i < this.ring.n; i++) peak = Math.max(peak, Math.abs(this.ring.at(0, i) || 0));
    let id = "open", label = "Eyes open";
    if (peak > 60) { id = "blink"; label = "Blink"; }
    else if (alphaO > 14) { id = "closed"; label = "Eyes closed: alpha rhythm"; }
    else if (betaF > 7) { id = "focus"; label = "Focus: frontal beta"; }
    else if (muC4 < 0.4 * muC3) { id = "left"; label = "Imagine LEFT hand"; }
    else if (muC3 < 0.4 * muC4) { id = "right"; label = "Imagine RIGHT hand"; }
    return { alphaO, betaF, muC3, muC4, peak, id, label };
  }
}

export function makeSim(s: SceneId): HeartSim | ArmSim | HeadSim {
  return s === "heart" ? new HeartSim() : s === "arm" ? new ArmSim() : new HeadSim();
}
