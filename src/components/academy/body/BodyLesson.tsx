"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Code2, Copy, Download, Image as ImageIcon, Pause, Play, Sparkles, Zap, ArrowRight, ArrowLeft, Loader2, AlertTriangle } from "lucide-react";
import { runPython, type RunResult } from "../PyRunner";
import { GuideSays, type Line } from "../Guide";
import { SCENES, EMG_COMMAND, makeSim, type SceneId, HeartSim, ArmSim, HeadSim } from "./sim";
import { SCRIPTS } from "./scripts";
import { BodyFigure, Inset } from "./Figure";
import { LessonChat } from "../LessonChat";
import { activeTimer, setCourseScore, testPoints, timeBonus } from "../profile";
import { RatingChip } from "../Rating";
import { FinalCheck, LessonIntro, Takeaways, type CheckQ } from "../learn";
import "../academy.css";

const KEY = "pieeg-academy-body-signals";
const ORDER: SceneId[] = ["heart", "arm", "head"];
const ALL_ACTIONS = ORDER.flatMap((s) => SCENES[s].actions.map((a) => `${s}:${a.id}`));

const STORY: Record<SceneId, Line[]> = {
  heart: [
    { text: "Your heart is an electric pump. Every beat sends a wave of about **1 millivolt** across your chest: 10 to 100 times bigger than brain waves.", mood: "talk" },
    { text: "Three pads: right arm **RA**, left arm **LA**, left leg **LL**. Between RA and LL (**Lead II**) the spikes are tallest: the **R-peaks**.", mood: "think" },
    { text: "Measure the time between two R-peaks and you have the heart rate: **BPM = 60 ÷ RR interval**. Click **Sprint**, then **Slow breath**, and watch the number.", mood: "happy" },
  ],
  arm: [
    { text: "Muscles talk in electricity too: **EMG**. It looks like noise, but the **size** of that noise is the effort.", mood: "talk" },
    { text: "A band of **8 electrodes** around the forearm sees which muscles fire. Every movement makes its own **pattern** across the 8 channels.", mood: "think" },
    { text: "The computer compares the pattern with templates and sends a command to the robot. Try **Make a fist**, then **Wrist up**.", mood: "happy" },
  ],
  head: [
    { text: "Brain signals are the quietest: a few **microvolts**. Instead of single spikes, we read **rhythms**.", mood: "talk" },
    { text: "Close your eyes and **alpha** (10 Hz) grows at the back of the head. Concentrate and **beta** (20 Hz) rises at the front.", mood: "think" },
    { text: "Imagine moving one hand and the **mu** rhythm drops on the *opposite* side of the brain. That's a real BCI command. Try both hands!", mood: "wow" },
  ],
};

const TAKE: Record<SceneId, string[]> = {
  heart: ["ECG is about **1 mV**: the biggest and easiest body signal to record.", "**BPM = 60 ÷ RR interval**, the time between two **R-peak**s.", "Heart rate naturally rises and falls with slow breathing: that variation is a sign of health."],
  arm: ["**EMG** is noise-like; its size (the RMS envelope) follows the effort.", "Several electrodes around the arm give a **pattern**, and each movement has its own.", "A classifier compares the pattern with templates and sends a command."],
  head: ["EEG is a few **microvolts**: we read rhythms, not single spikes.", "Eyes closed → **alpha** at the back; concentration → **beta** at the front.", "Imagining one hand lowers the **mu** rhythm on the opposite side: a real BCI command."],
};
const MISTAKE: Record<SceneId, string> = {
  heart: "Measuring heart rate from too few beats. Average several RR intervals, as the script does.",
  arm: "Training on one day and testing on another without re-placing the band in the same spot: the pattern shifts.",
  head: "Expecting a clear BCI signal from one trial. Real systems average many tries and calibrate per person.",
};
const BODY_FAQ: Record<SceneId, { q: string; a: string }[]> = {
  heart: [
    { q: "Why three electrodes?", a: "Two electrodes give one **lead** (the voltage between them). Three (RA, LA, LL) give three leads that look at the heart from different angles: the Einthoven triangle." },
    { q: "What is heart-rate variability?", a: "The small changes in time between beats. A healthy, relaxed heart speeds up a little when you breathe in and slows when you breathe out. More variation at rest is usually a good sign." },
  ],
  arm: [
    { q: "Why does EMG look like noise?", a: "Thousands of muscle fibres fire at random moments. Their sum looks like noise, but its **size** grows with effort, so we measure the RMS envelope." },
    { q: "Could this control a real prosthetic?", a: "Yes. Many myoelectric prostheses use the same idea: a few EMG channels, an envelope, and a pattern classifier trained for each user." },
  ],
  head: [
    { q: "Why does closing my eyes create alpha?", a: "With no visual input, the visual cortex at the back of the head falls into a slow, synchronised 10 Hz rhythm: alpha. Open the eyes and it breaks up." },
    { q: "Is motor imagery a real BCI?", a: "Yes. Imagining a hand movement lowers the **mu** rhythm over the opposite motor cortex. Classic BCIs turn that into left/right commands, but they need calibration and many trials." },
  ],
};

type Live =
  | { scene: "heart"; bpm: number; hrv: number; act: number[] }
  | { scene: "arm"; rms: number[]; id: string; level: number; act: number[] }
  | { scene: "head"; alphaO: number; betaF: number; muC3: number; muC4: number; id: string; label: string; act: number[]; eyes: boolean };

/* ------------------------------------------------------------ chart */
function drawChart(cv: HTMLCanvasElement, sim: HeartSim | ArmSim | HeadSim, scene: SceneId, action: string) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  if (!W || !H) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const g = cv.getContext("2d")!; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = "#07090d"; g.fillRect(0, 0, W, H);
  const S = SCENES[scene], rows = S.rows.length, L = 54, R = 10, T = 8, B = 20, pw = W - L - R, rh = (H - T - B) / rows;
  const win = scene === "heart" ? 5 : 4, fs = sim.fs, n = sim.ring.n, span = Math.round(win * fs), i0 = n - span;
  // grid: one line per second
  g.strokeStyle = "rgba(148,163,184,.08)"; g.lineWidth = 1;
  const tNow = n / fs;
  for (let s = Math.ceil(tNow - win); s <= tNow - 0.6; s++) { const x = L + ((s - (tNow - win)) / win) * pw; g.beginPath(); g.moveTo(x, T); g.lineTo(x, H - B); g.stroke(); g.fillStyle = "#475569"; g.font = "10px system-ui"; g.fillText(`${s}s`, x + 2, H - 6); }
  const rel = relevance(scene, action);
  for (let r = 0; r < rows; r++) {
    const y0 = T + rh * (r + 0.5);
    g.fillStyle = rel[r] > 0.3 ? "#e2e8f0" : "#64748b"; g.font = "600 11px system-ui"; g.textBaseline = "middle"; g.fillText(S.rows[r], 8, y0);
    g.strokeStyle = "rgba(148,163,184,.07)"; g.beginPath(); g.moveTo(L, y0); g.lineTo(W - R, y0); g.stroke();
    const scale = scene === "heart" ? (rh * 0.42) / 1.0 : scene === "arm" ? (rh * 0.45) / 1.0 : (rh * 0.5) / 50; // per mV or µV
    const yOff = scene === "heart" ? rh * 0.18 : 0;
    const color = scene === "head" ? (rel[r] > 0.3 ? "#22d3ee" : "rgba(34,211,238,.45)") : S.color;
    g.strokeStyle = color; g.lineWidth = scene === "arm" ? 1 : 1.4; g.globalAlpha = scene === "arm" ? 0.55 : 1;
    g.beginPath();
    const per = span / pw;
    for (let px = 0; px < pw; px++) {
      const a = i0 + Math.floor(px * per), b = i0 + Math.floor((px + 1) * per);
      let mn = Infinity, mx = -Infinity;
      for (let i = a; i < Math.max(a + 1, b); i++) { const v = sim.ring.at(r, i); if (v < mn) mn = v; if (v > mx) mx = v; }
      if (!isFinite(mn)) continue;
      const x = L + px, ya = y0 + yOff - mx * scale, yb = y0 + yOff - mn * scale;
      if (px === 0) g.moveTo(x, ya); else g.lineTo(x, ya);
      if (yb - ya > 0.8) g.lineTo(x, yb);
    }
    g.stroke(); g.globalAlpha = 1;
    if (scene === "arm") {
      const env = (sim as ArmSim).env;
      g.strokeStyle = "#fde68a"; g.lineWidth = 2; g.beginPath();
      for (let px = 0; px < pw; px += 2) { const v = env.at(r, i0 + Math.floor(px * per)); if (!isFinite(v)) continue; const y = y0 - 2 * v * scale * 0.5; if (px === 0) g.moveTo(L + px, y); else g.lineTo(L + px, y); }
      g.stroke();
    }
  }
  if (scene === "heart") {
    const beats = (sim as HeartSim).beats, y0 = T + rh * 1.5;
    g.fillStyle = "#fff";
    for (const bt of beats) { if (bt < tNow - win || bt > tNow) continue; const x = L + ((bt - (tNow - win)) / win) * pw; g.beginPath(); g.moveTo(x, y0 - rh * 0.47); g.lineTo(x - 4, y0 - rh * 0.47 - 7); g.lineTo(x + 4, y0 - rh * 0.47 - 7); g.fill(); }
  }
  // scale label
  g.fillStyle = "#64748b"; g.font = "10px system-ui"; g.textBaseline = "alphabetic"; g.textAlign = "right";
  g.fillText(scene === "head" ? "±50 µV per row" : scene === "arm" ? "±1 mV per row · yellow = RMS envelope" : "mV · ▼ = detected R-peak", W - R - 4, 14);
  g.textAlign = "left";
}

function relevance(scene: SceneId, action: string): number[] {
  if (scene === "heart") return [0.6, 1, 0.5];
  if (scene === "arm") return [1, 1, 1, 1, 1, 1, 1, 1];
  const m: Record<string, number[]> = {
    open: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], closed: [0, 0, 0.2, 0.2, 0.6, 0.6, 1, 1], focus: [1, 1, 0.5, 0.5, 0.2, 0.2, 0, 0],
    blink: [1, 1, 0.2, 0.2, 0, 0, 0, 0], left: [0, 0, 1, 1, 0, 0, 0, 0], right: [0, 0, 1, 1, 0, 0, 0, 0],
  };
  return m[action] ?? m.open;
}

/* ------------------------------------------------------------ python highlighting */
const KW = /\b(import|from|as|def|return|for|in|if|elif|else|while|and|or|not|True|False|None|with|lambda|print)\b/g;
function hlLine(line: string, inDoc: boolean): { html: string; inDoc: boolean } {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  if (inDoc || line.trim().startsWith('"""')) {
    const count = (line.match(/"""/g) || []).length;
    const still = inDoc ? count === 0 : count === 1;
    return { html: `<span class="py-doc">${esc(line)}</span>`, inDoc: still };
  }
  let out = "", rest = line;
  const ci = (() => { let q = false, qc = ""; for (let i = 0; i < line.length; i++) { const c = line[i]; if (q) { if (c === qc) q = false; } else if (c === '"' || c === "'") { q = true; qc = c; } else if (c === "#") return i; } return -1; })();
  let comment = "";
  if (ci >= 0) { comment = line.slice(ci); rest = line.slice(0, ci); }
  const parts = rest.split(/((?:f?"[^"]*")|(?:f?'[^']*'))/g);
  for (const p of parts) {
    if (/^f?["']/.test(p)) out += `<span class="py-str">${esc(p)}</span>`;
    else out += esc(p).replace(KW, '<span class="py-kw">$1</span>').replace(/\b(\d+\.?\d*)\b/g, '<span class="py-num">$1</span>').replace(/\b([a-zA-Z_]\w*)(?=\()/g, '<span class="py-fn">$1</span>');
  }
  if (comment) out += `<span class="py-com">${esc(comment)}</span>`;
  return { html: out, inDoc: false };
}

function highlight(code: string) {
  const out: string[] = [];
  let doc = false;
  for (const l of code.split("\n")) { const r = hlLine(l, doc); doc = r.inDoc; out.push(r.html); }
  return out;
}

function CodePanel({ scene, action }: { scene: SceneId; action: string }) {
  const S = SCENES[scene];
  const [tab, setTab] = useState<"code" | "out">("code");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ code: string; r: RunResult } | null>(null);
  const code = useMemo(() => SCRIPTS[S.script].replace(new RegExp(`^${S.varName} = "\\w+"`, "m"), `${S.varName} = "${action}"`), [S, action]);
  const lines = useMemo(() => highlight(code), [code]);
  const varLine = code.split("\n").findIndex((l) => l.startsWith(`${S.varName} = `));
  const label = S.actions.find((a) => a.id === action)?.label ?? action;
  return (
    <div className="bs-code">
      <div className="bs-code-head">
        <div className="bs-code-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "code"} onClick={() => setTab("code")}><Code2 size={14} /> {S.script}</button>
          <button type="button" role="tab" aria-selected={tab === "out"} onClick={() => setTab("out")}><ImageIcon size={14} /> Output</button>
        </div>
        <div className="bs-code-act">
          <button type="button" className="bs-run" disabled={busy} onClick={async () => {
            setBusy(true); setTab("out");
            try { setRes({ code, r: await runPython(code) }); }
            catch (e) { setRes({ code, r: { stdout: "", images: [], error: String((e as Error).message || e), ms: 0 } }); }
            finally { setBusy(false); }
          }}>{busy ? <Loader2 size={14} className="spin" /> : <Play size={14} />} {busy ? "Running…" : "Run"}</button>
          <button type="button" onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1200); }} title="Copy">{copied ? <Check size={14} /> : <Copy size={14} />}</button>
          <button type="button" title="Download .py" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([code], { type: "text/x-python" })); a.download = S.script; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }}><Download size={14} /></button>
        </div>
      </div>
      {tab === "code" ? (
        <div className="bs-code-body">
          <pre>{lines.map((h, i) => <div key={i} className={`ln ${i === varLine ? "hl" : ""}`}><span className="no">{i + 1}</span><code dangerouslySetInnerHTML={{ __html: h || " " }} />{i === varLine && <em className="ln-tag">← follows your click</em>}</div>)}</pre>
        </div>
      ) : (
        <div className="bs-out">
          {busy && <p className="bs-running"><Loader2 size={14} className="spin" /> Running Python in your browser (the first run downloads it, about 15 MB)…</p>}
          {!busy && res && res.code === code ? (
            <>
              {res.r.stdout && <pre className="bs-cmd">{res.r.stdout}</pre>}
              {res.r.error && <pre className="bs-err"><AlertTriangle size={14} /> {res.r.error}</pre>}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {res.r.images.map((b, i) => <img key={i} src={`data:image/png;base64,${b}`} alt={`Figure made by ${S.script}`} />)}
              <p>You just ran <b>{S.script}</b> for <b>{label}</b> in your browser, in {(res.r.ms / 1000).toFixed(1)} s.</p>
            </>
          ) : !busy && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/academy/body-signals/${scene}-${action}.png`} alt={`Matplotlib figure produced by ${S.script} for ${label}`} loading="lazy" />
              <p>The figure this script makes for <b>{label}</b>. Press <b>▶ Run</b> to run it yourself, right here. Or on your computer:</p>
              <pre className="bs-cmd">pip install numpy scipy matplotlib{"\n"}python {S.script}</pre>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ result cards */
function Bar({ label, v, color, text }: { label: string; v: number; color: string; text?: string }) {
  return <div className="bs-bar"><span>{label}</span><i><b style={{ width: `${Math.max(2, Math.min(100, v * 100))}%`, background: color }} /></i><em>{text}</em></div>;
}

function Gripper({ close, tilt }: { close: number; tilt: number }) {
  const o = 18 * (1 - close);
  return (
    <svg viewBox="0 0 120 90" className="bs-grip" aria-label="Robot gripper">
      <rect x="6" y="70" width="40" height="12" rx="3" fill="#334155" />
      <g style={{ transform: `rotate(${-tilt * 28}deg)`, transformOrigin: "26px 72px", transition: "transform .25s" }}>
        <rect x="22" y="30" width="8" height="42" rx="3" fill="#64748b" />
        <g transform="translate(26 30)">
          <rect x="-4" y="-6" width="40" height="10" rx="3" fill="#94a3b8" />
          <g style={{ transform: `translateY(${-o * 0.4}px) rotate(${-o}deg)`, transformOrigin: "34px -2px", transition: "transform .2s" }}><path d="M30 -6 L58 -14 L60 -8 L36 0Z" fill="#f59e0b" /></g>
          <g style={{ transform: `translateY(${o * 0.4}px) rotate(${o}deg)`, transformOrigin: "34px 2px", transition: "transform .2s" }}><path d="M30 4 L58 12 L60 6 L36 -2Z" fill="#f59e0b" /></g>
        </g>
      </g>
    </svg>
  );
}

function Result({ live, scene, action }: { live: Live | null; scene: SceneId; action: string }) {
  const S = SCENES[scene], a = S.actions.find((x) => x.id === action)!;
  if (!live || live.scene !== scene) return <div className="bs-result" />;
  if (live.scene === "heart") {
    return (
      <div className="bs-result">
        <div className="bs-big"><b>{live.bpm ? Math.round(live.bpm) : "--"}</b><span>BPM</span></div>
        <div className="bs-res-text"><span className="bs-k">Measured from R-peaks</span><h4 style={{ color: S.color }}>{a.label}</h4><p>{a.note}</p><p className="bs-small">Beat-to-beat variation: <b>{live.hrv ? Math.round(live.hrv) : "--"} ms</b>{action === "breathe" ? " (high: breathing at work)" : ""}</p></div>
      </div>
    );
  }
  if (live.scene === "arm") {
    const close = live.id === "fist" ? 1 : live.id === "pinch" ? 0.55 : 0, tilt = live.id === "up" ? 1 : live.id === "down" ? -1 : 0;
    const ok = live.id === action;
    return (
      <div className="bs-result">
        <Gripper close={close} tilt={tilt} />
        <div className="bs-res-text">
          <span className="bs-k">Recognised {ok ? "" : "· adjusting…"}</span>
          <h4 style={{ color: S.color }}>{EMG_COMMAND[live.id]}</h4>
          <p>{a.note}</p>
          <div className="bs-mini">{live.rms.map((v, i) => <i key={i} title={`Ch${i + 1}: ${v.toFixed(2)} mV`} style={{ height: `${Math.min(100, (v / 0.7) * 100)}%` }} />)}</div>
        </div>
      </div>
    );
  }
  const arrow = live.id === "left" ? "←" : live.id === "right" ? "→" : "";
  return (
    <div className="bs-result">
      <div className="bs-bars">
        <Bar label="Alpha · O1/O2" v={live.alphaO / 30} color="#22d3ee" text={`${live.alphaO.toFixed(0)} µV`} />
        <Bar label="Beta · Fp1/Fp2" v={live.betaF / 13} color="#a78bfa" text={`${live.betaF.toFixed(0)} µV`} />
        <Bar label="Mu · C3" v={live.muC3 / 10} color="#22c55e" text={`${live.muC3.toFixed(1)} µV`} />
        <Bar label="Mu · C4" v={live.muC4 / 10} color="#f59e0b" text={`${live.muC4.toFixed(1)} µV`} />
      </div>
      <div className="bs-res-text"><span className="bs-k">Recognised</span><h4 style={{ color: S.color }}>{arrow && <span className="bs-arrow">{arrow}</span>}{live.label}</h4><p>{a.note}</p></div>
    </div>
  );
}

/* ------------------------------------------------------------ final quiz */
const QUIZ: CheckQ[] = [
  { q: "An ECG signal is about 1 mV tall. How does that compare with EEG?", o: ["About 10–100× bigger than EEG", "About the same size", "Smaller than EEG", "ECG has no voltage, only timing"], c: 0, e: "Scalp EEG is roughly 10–100 µV; the heart's signal is about 1 mV (1000 µV), so 10 to 100 times larger. That's why ECG is the easiest biosignal to record." },
  { q: "Two R-peaks are 0.5 s apart. What is the heart rate?", o: ["120 bpm", "50 bpm", "60 bpm", "200 bpm"], c: 0, e: "BPM = 60 ÷ RR interval = 60 ÷ 0.5 = 120 beats per minute." },
  { q: "Why does the heart rate rise and fall during Slow breath?", o: ["Breathing in speeds the heart up, breathing out slows it (heart-rate variability)", "The electrodes move with the chest", "The filter changes with each breath", "It's measurement error"], c: 0, e: "This is respiratory sinus arrhythmia, a sign of a healthy, relaxed nervous system. Large beat-to-beat variation during slow breathing is a good thing." },
  { q: "EMG looks like noise. Which part carries the information?", o: ["Its size: the RMS envelope shows how hard the muscle works", "The exact shape of each spike", "Its frequency, which jumps from 10 to 1000 Hz", "Nothing: EMG is pure noise"], c: 0, e: "Thousands of muscle fibres fire at random moments, so the raw trace is noise-like. Its strength (RMS envelope) follows the effort." },
  { q: "Why use 8 electrodes around the forearm instead of just one?", o: ["Different movements use different muscles, so the 8-channel pattern tells which movement it is", "To make the signal 8 times stronger", "One electrode per finger", "Because EMG needs 8 V"], c: 0, e: "A fist fires the palm-side flexors, wrist-up fires the extensors on the back. The pattern across channels is what the classifier recognises." },
  { q: "You close your eyes. What changes in the EEG?", o: ["Alpha (≈10 Hz) grows at the back of the head (O1, O2)", "Beta grows at the forehead", "All channels go flat", "Big spikes appear on Fp1 and Fp2"], c: 0, e: "With eyes closed, the visual cortex idles and produces a strong alpha rhythm at the occipital electrodes." },
  { q: "You imagine moving your LEFT hand. Which electrode's mu rhythm drops?", o: ["C4, over the right side of the brain", "C3, over the left side", "O1 and O2", "Fp1"], c: 0, e: "Each hand is controlled by the opposite side of the brain. Imagining the left hand desynchronises (lowers) the mu rhythm over the right motor cortex: C4." },
  { q: "Where do eye blinks show up most strongly?", o: ["Fp1 and Fp2, just above the eyes", "O1 and O2, over the visual cortex", "C3 and C4", "Equally on every channel"], c: 0, e: "The eye is a small battery. When the lid moves, it creates a large spike on the electrodes closest to the eyes: Fp1 and Fp2." },
];

/* ------------------------------------------------------------ main */
export default function BodyLesson() {
  const [scene, setScene] = useState<SceneId>("heart");
  const [action, setAction] = useState("rest");
  const [running, setRunning] = useState(true);
  const [live, setLive] = useState<Live | null>(null);
  const [tried, setTried] = useState<Record<string, true>>({});
  const [quizDone, setQuizDone] = useState<Record<string, true>>({});
  const [fails, setFails] = useState<Record<string, number>>({});
  const timeRef = useRef<{ time: number; done: number | null }>({ time: 0, done: null });
  const [toast, setToast] = useState<string | null>(null);
  const simRef = useRef<HeartSim | ArmSim | HeadSim | null>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const beatRef = useRef(0);
  const runRef = useRef(true);
  const actionRef = useRef(action);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "{}");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring saved progress after hydration
      if (s.tried) setTried(s.tried);
      if (s.quiz) setQuizDone(s.quiz);
      if (s.fails) setFails(s.fails);
      if (s.time && typeof s.time.time === "number") timeRef.current = { time: s.time.time, done: s.time.done ?? null };
    } catch {}
    loaded.current = true;
  }, []);
  useEffect(() => { if (loaded.current) try { localStorage.setItem(KEY, JSON.stringify({ tried, quiz: quizDone, fails, time: timeRef.current })); } catch {} }, [tried, quizDone, fails]);

  // active time on the lesson, and the moment all 8 questions were passed (for the time bonus)
  useEffect(() => activeTimer(() => { timeRef.current.time += 1; }), []);
  useEffect(() => {
    if (!loaded.current) return;
    const t = timeRef.current;
    if (t.done === null && QUIZ.every((_, i) => quizDone[`q${i}`])) t.done = t.time;
    let points = 0;
    QUIZ.forEach((_, i) => { if (quizDone[`q${i}`]) points += testPoints(fails[`q${i}`] ?? 0); });
    if (t.done !== null) points += timeBonus(t.done, 15);
    setCourseScore("body", { points, passed: Object.keys(quizDone).length, tests: QUIZ.length, time: t.time });
  }, [quizDone, fails]);

  const toastTimer = useRef<number | undefined>(undefined);
  const flash = useCallback((m: string) => { setToast(m); window.clearTimeout(toastTimer.current); toastTimer.current = window.setTimeout(() => setToast(null), 1800); }, []);
  const choose = useCallback((s: SceneId, a: string) => {
    setScene(s); setAction(a); actionRef.current = a;
    const k = `${s}:${a}`;
    setTried((t) => (t[k] ? t : { ...t, [k]: true }));
  }, []);

  // new simulator per scene, warmed up so the chart is full straight away
  useEffect(() => {
    const sim = makeSim(scene); sim.setAction(actionRef.current);
    for (let i = 0; i < 6 * 30; i++) sim.advance(1 / 30);
    simRef.current = sim;
  }, [scene]);
  useEffect(() => { simRef.current?.setAction(action); }, [action]);
  useEffect(() => { runRef.current = running; }, [running]);

  // animation loop: advance the simulator, draw the chart, publish values ~10×/s
  useEffect(() => {
    let raf = 0, last = performance.now(), pub = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const sim = simRef.current;
      if (sim && runRef.current) {
        sim.advance(dt);
        if (cvRef.current) drawChart(cvRef.current, sim, scene, actionRef.current);
        if (sim instanceof HeartSim) { const tb = sim.beats[sim.beats.length - 1] ?? -9; beatRef.current = Math.exp(-Math.max(0, sim.t - tb) / 0.12); }
        pub += dt;
        if (pub > 0.1) {
          pub = 0;
          if (sim instanceof HeartSim) { const m = sim.measured(); const rr = Array.from({ length: 3 }, (_, c) => { let s = 0; for (let i = sim.ring.n - 125; i < sim.ring.n; i++) s = Math.max(s, Math.abs(sim.ring.at(c, i) || 0)); return s / 1.2; }); setLive({ scene: "heart", bpm: m.bpm, hrv: m.hrv, act: rr }); }
          else if (sim instanceof ArmSim) { const c = sim.classify(); const rms = sim.rms(); setLive({ scene: "arm", rms, id: c.id, level: c.level, act: rms.map((v) => v / 0.6) }); }
          else { const f = sim.features(); const act = Array.from({ length: 8 }, (_, c) => { let s = 0; const N = sim.fs; for (let i = sim.ring.n - N; i < sim.ring.n; i++) { const v = sim.ring.at(c, i) || 0; s += v * v; } return (Math.sqrt(s / N) - 7) / 14; }); setLive({ scene: "head", ...f, act, eyes: sim.eyesClosed() }); }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [scene]);

  const S = SCENES[scene];
  const passed = Object.keys(quizDone).length;
  const act = live && live.scene === scene ? live.act : [];
  const eyes = live && live.scene === "head" ? live.eyes : false;
  const sceneIdx = ORDER.indexOf(scene);

  return (
    <div className="acad bs">
      <header className="acad-head">
        <div className="crumbs"><Link href="/academy">Academy</Link> <span>›</span> <b>Body signals in action</b></div>
        <div className="acad-title">
          <div>
            <h1>Body signals in action</h1>
            <p>Heart, muscles and brain: see how each signal is recorded, what it looks like, and the Python that draws it</p>
          </div>
          <div className="acad-meta">
            <div className="xp-meter" title="Final-check questions passed"><Zap size={16} /><b>{passed}</b><span>/ {QUIZ.length} tests</span><i style={{ width: `${(100 * passed) / QUIZ.length}%` }} /></div>
            <RatingChip />
          </div>
        </div>
        <div className="progress"><i style={{ width: `${(100 * Object.keys(tried).length) / ALL_ACTIONS.length}%` }} /></div>
      </header>

      <div className="bs-intro"><LessonIntro mins={15} goals={["How heart, muscle and brain signals are recorded", "What each signal looks like and what we measure from it", "The Python that turns each signal into a number or a command"]} /></div>
      <div className="bs-story"><GuideSays lines={STORY[scene]} sceneKey={scene} compact /></div>

      <section className="bs-panel" aria-label="Live demo">
        <div className="bs-top">
          <span className="bs-eyebrow">See how it&apos;s used</span>
          <div className="bs-tabs" role="tablist">
            {ORDER.map((s) => <button key={s} type="button" role="tab" aria-selected={scene === s} onClick={() => choose(s, SCENES[s].actions[0].id)}>{SCENES[s].tab}</button>)}
          </div>
        </div>
        <div className="bs-grid">
          <div className="bs-fig">
            <div className="bs-fig-art">
              <BodyFigure scene={scene} act={act} eyesClosed={eyes} beatRef={beatRef} />
              <div className={`bs-inset-wrap at-${scene}`}><Inset scene={scene} act={act} /></div>
            </div>
            <p>{S.caption}</p>
          </div>
          <div className="bs-demo">
            <div className="bs-actions">
              {S.actions.map((a) => (
                <button key={a.id} type="button" aria-pressed={action === a.id} onClick={() => choose(scene, a.id)}>
                  {tried[`${scene}:${a.id}`] && <Check size={12} />} {a.label}
                </button>
              ))}
            </div>
            <Result live={live} scene={scene} action={action} />
            <div className="bs-chart-wrap">
              <canvas ref={cvRef} className="bs-chart" style={{ height: scene === "heart" ? 240 : 320 }} aria-label={`Live ${S.rows.length}-channel signal`} />
            </div>
            <div className="bs-foot">
              <span>Simulated signals, same model as the Python script. Electrode positions are illustrative.</span>
              <button type="button" className="bs-pause" onClick={() => setRunning(!running)} aria-label={running ? "Pause" : "Play"}>{running ? <Pause size={13} /> : <Play size={13} />} {running ? "Pause" : "Play"}</button>
            </div>
          </div>
          <CodePanel scene={scene} action={action} />
        </div>
        <div className="bs-nav">
          <button type="button" className="btn-ghost" disabled={sceneIdx === 0} onClick={() => choose(ORDER[sceneIdx - 1], SCENES[ORDER[sceneIdx - 1]].actions[0].id)}><ArrowLeft size={15} /> {sceneIdx > 0 ? SCENES[ORDER[sceneIdx - 1]].tab : "Previous"}</button>
          <span className="muted small">Tried {S.actions.filter((a) => tried[`${scene}:${a.id}`]).length} of {S.actions.length} in this scene · {Object.keys(tried).length} of {ALL_ACTIONS.length} overall</span>
          {sceneIdx < ORDER.length - 1
            ? <button type="button" className="btn-primary" onClick={() => choose(ORDER[sceneIdx + 1], SCENES[ORDER[sceneIdx + 1]].actions[0].id)}>{SCENES[ORDER[sceneIdx + 1]].tab} <ArrowRight size={15} /></button>
            : <a className="btn-primary" href="#final-check">Final check <ArrowRight size={15} /></a>}
        </div>
      </section>

      <div className="bs-after">
        <Takeaways items={TAKE[scene]} mistake={MISTAKE[scene]} />
        <LessonChat lessonId={`body-${scene}`} lessonTitle={SCENES[scene].tab} faq={BODY_FAQ[scene]}
          context={`I'm on the PiEEG Academy lesson "Body signals in action", part "${SCENES[scene].tab}" (${SCENES[scene].title}). `} />
      </div>

      <section className="bs-compare panel">
        <h4>Three signals side by side</h4>
        <div className="bs-table">
          <div className="h">Signal</div><div className="h">Size</div><div className="h">Sampling</div><div className="h">What we measure</div><div className="h">Python tool</div>
          <div><b style={{ color: "#ef4444" }}>ECG</b> heart</div><div>≈ 1 mV</div><div>250 Hz</div><div>R-peaks → BPM, variation</div><div><code>find_peaks</code></div>
          <div><b style={{ color: "#f59e0b" }}>EMG</b> muscle</div><div>0.05–1 mV</div><div>1000 Hz</div><div>RMS envelope → pattern</div><div><code>np.convolve</code></div>
          <div><b style={{ color: "#06b6d4" }}>EEG</b> brain</div><div>5–50 µV</div><div>250 Hz</div><div>Band power: alpha, beta, mu</div><div><code>welch</code></div>
        </div>
      </section>

      <section id="final-check" className="bs-final panel">
        <div className="panel-head"><h4><Sparkles size={16} style={{ display: "inline", verticalAlign: -2, color: "var(--a-pri)" }} /> Final check</h4><span className="muted small">8 questions · 10 XP each</span></div>
        <FinalCheck id="body" questions={QUIZ} badge="Body signals complete" isDone={(i) => !!quizDone[`q${i}`]}
          reward={(i) => testPoints(fails[`q${i}`] ?? 0)}
          onAnswer={(i, ok) => {
            if (ok) setQuizDone((d) => { if (d[`q${i}`]) return d; const f = fails[`q${i}`] ?? 0; flash(`+${testPoints(f)} points${f === 0 ? " · first try!" : ""}`); return { ...d, [`q${i}`]: true }; });
            else if (!quizDone[`q${i}`]) setFails((f) => ({ ...f, [`q${i}`]: (f[`q${i}`] ?? 0) + 1 }));
          }}
          next={{ href: "/academy/signal-processing/chapter-0", label: "Next: Chapter 0, see your EEG" }} />
      </section>

      {toast && <div className="toast" role="status"><Zap size={16} /> {toast}</div>}
    </div>
  );
}
