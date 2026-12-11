"use client";

/**
 * IronBCI-128 interactive guide for the store page (/store/ironbci-128):
 * "Where to use it" live demos, "How to set it up" in 7 steps (incl. every electrode
 * connector with its real pinout), and safety. Same look as the IronBCI-32 guide.
 *
 * Wiring facts come from github.com/pieeg-club/IronBCI-128 (README, channel_map.png,
 * pinout_J201.png, ear_clips_J301.png). Styles: ./ironbci128-store-guide.css (scoped to
 * #ironbci128-guide). Demo signals are simulated.
 */

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import "./ironbci128-store-guide.css";

/* ------------------------------------------------------------------ data */

type Conn = { id: string; side: "top" | "bottom"; pos: "n" | "s" | "e" | "w"; a: number; b: number; color: string };
// Channel blocks per connector (firmware order), from channel_map.png. Bottom side is "seen from below".
const CONNS: Conn[] = [
  { id: "J201", side: "top", pos: "s", a: 1, b: 33, color: "#268aff" },
  { id: "J203", side: "top", pos: "w", a: 9, b: 41, color: "#32947b" },
  { id: "J205", side: "top", pos: "n", a: 17, b: 49, color: "#9468c7" },
  { id: "J207", side: "top", pos: "e", a: 25, b: 57, color: "#bd7b18" },
  { id: "J202", side: "bottom", pos: "s", a: 65, b: 97, color: "#e5484d" },
  { id: "J204", side: "bottom", pos: "e", a: 73, b: 105, color: "#0891b2" },
  { id: "J206", side: "bottom", pos: "n", a: 81, b: 113, color: "#d6409f" },
  { id: "J208", side: "bottom", pos: "w", a: 89, b: 121, color: "#6e7d14" },
];
const rng = (a: number) => `${a}–${a + 7}`;

// 128 electrode positions: concentric rings on the scalp (an equidistant-style layout), unit disc, y down = back of head.
type Pt = { x: number; y: number; conn: number };
function makeHead(): Pt[] {
  const rings: [number, number][] = [[0, 1], [0.17, 6], [0.33, 12], [0.49, 18], [0.64, 24], [0.79, 30], [0.93, 37]];
  const pts: { x: number; y: number; a: number }[] = [];
  rings.forEach(([r, n], k) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (k % 2 ? Math.PI / n : 0) - Math.PI / 2;
      pts.push({ x: r * Math.cos(a), y: r * Math.sin(a), a: Math.atan2(r * Math.sin(a), r * Math.cos(a) || 1e-9) });
    }
  });
  // example grouping: 8 scalp sectors of 16 electrodes, one connector each
  const order = pts.map((p, i) => ({ i, a: (Math.atan2(p.x, -p.y) + Math.PI * 2 + Math.PI / 8) % (Math.PI * 2) }))
    .sort((u, v) => u.a - v.a);
  const conn = new Array(pts.length).fill(0);
  order.forEach((o, k) => { conn[o.i] = Math.floor(k / 16); });
  const sectorToConn = [2, 6, 3, 5, 0, 4, 1, 7]; // N, NE, E, SE, S, SW, W, NW  → nice colour spread
  // rounded so server and browser render identical SVG (Math.sin/cos can differ in the last digit)
  const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
  return pts.map((p, i) => ({ x: r4(p.x), y: r4(p.y), conn: sectorToConn[conn[i]] }));
}

// named sites for the demo traces (unit disc, y down = back)
const SITE: Record<string, [number, number]> = {
  Fp1: [-0.22, -0.82], Fz: [0, -0.42], Cz: [0, 0], Pz: [0, 0.42], Oz: [0, 0.84], C3: [-0.48, 0], C4: [0.48, 0],
};

type Mode = "maps" | "motor" | "blink" | "erp";
const USES: { id: Mode; title: string; sub: string; sig: string; lead: string; lanes: string[]; ctl: [string, string, string][]; chips: string[]; note: string; cap: string }[] = [
  {
    id: "maps", title: "High-density brain maps", sub: "128-point topography", sig: "EEG, all 128 channels",
    lead: "With 128 points the map stops being a guess between electrodes. Alpha gathers over the back of the head when the eyes close, and beta spreads over the front and centre during effort, with sharp edges you can measure.",
    lanes: ["Fz", "Cz", "Pz", "Oz"], ctl: [["eyes", "Close eyes", "E"], ["math", "Do mental math", "M"]],
    chips: ["Topographic maps", "Spectral analysis", "MNE-Python"], note: "Close your eyes and watch the back of the head.",
    cap: "128 positions in an equidistant layout",
  },
  {
    id: "motor", title: "Motor imagery BCI", sub: "Imagine left or right hand", sig: "EEG, motor strip",
    lead: "Imagining a hand movement lowers the mu rhythm over the opposite motor cortex. Dense coverage around C3 and C4 separates left from right more cleanly, which is what a BCI classifier needs.",
    lanes: ["C3", "Cz", "C4", "Pz"], ctl: [["left", "Imagine left hand", "L"], ["right", "Imagine right hand", "R"]],
    chips: ["CSP filters", "Riemannian classifiers", "Real-time feedback"], note: "Imagine a hand and watch the opposite side go quiet.",
    cap: "Dense rows over the motor strip, C3 to C4",
  },
  {
    id: "blink", title: "Remove artifacts with ICA", sub: "Separate eyes from brain", sig: "EEG + eye artifacts",
    lead: "Blinks swamp the frontal channels. ICA splits the recording into independent sources, and with 128 channels it has far more to work with, so the eye component comes out cleanly and the brain signal stays.",
    lanes: ["Fp1", "Fz", "Cz", "Oz"], ctl: [["blink", "Blink", "B"], ["ica", "Apply ICA", "I"]],
    chips: ["ICA", "EEGLAB", "MNE-Python"], note: "Blink, then turn ICA on and blink again.",
    cap: "Frontal rows pick up every blink",
  },
  {
    id: "erp", title: "P300 and ERPs", sub: "Event-related potentials", sig: "EEG, time-locked",
    lead: "About 300 ms after a target you were waiting for, a positive wave rises over the parietal scalp. With 128 channels you can see its full shape and where it peaks.",
    lanes: ["Fz", "Cz", "Pz", "Oz"], ctl: [["target", "Show a target", "T"]],
    chips: ["P300 spellers", "Oddball paradigms", "Source imaging"], note: "Press Show a target and watch Pz around 300 ms later.",
    cap: "Parietal coverage for the P300",
  },
];

/* ------------------------------------------------------------- helpers */

const g2 = (x: number, y: number, cx: number, cy: number, s: number) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s));
function cmap(v: number): [number, number, number] {
  const st: [number, [number, number, number]][] = [[0, [238, 244, 255]], [0.4, [142, 193, 255]], [0.75, [0, 113, 227]], [1, [255, 159, 10]]];
  v = Math.max(0, Math.min(1, v));
  for (let i = 1; i < st.length; i++) {
    if (v <= st[i][0]) {
      const [a0, c0] = st[i - 1], [a1, c1] = st[i], f = (v - a0) / (a1 - a0);
      return [0, 1, 2].map((k) => c0[k] + (c1[k] - c0[k]) * f) as [number, number, number];
    }
  }
  return st[st.length - 1][1];
}

function HeadOutline({ w = 300 }: { w?: number }) {
  const cx = w / 2, cy = w / 2 + 14, r = w / 2 - 28;
  return (
    <g>
      <path d={`M${cx - 16} ${cy - r + 3} Q${cx} ${cy - r - 18} ${cx + 16} ${cy - r + 3}`} fill="#d9dbe2" />
      <ellipse cx={cx - r - 4} cy={cy} rx="9" ry="26" fill="#d9dbe2" />
      <ellipse cx={cx + r + 4} cy={cy} rx="9" ry="26" fill="#d9dbe2" />
      <circle cx={cx} cy={cy} r={r} fill="#eef0f4" stroke="#c9ccd5" strokeWidth="1.5" />
    </g>
  );
}

/* --------------------------------------------------------------- component */

export default function IronBCI128StoreGuide() {
  const head = useMemo(() => makeHead(), []);
  const [mode, setMode] = useState<Mode>("maps");
  const [press, setPress] = useState<Record<string, boolean>>({});
  const [band, setBand] = useState<"alpha" | "beta">("alpha");
  const use = USES.find((u) => u.id === mode)!;

  // set-up state
  const KIT = [
    ["IronBCI-128 board", ""], ["Two micro-USB cables", "one for power (J103), one full data cable (J99)"],
    ["A 5 V USB power source", "for J103, e.g. a USB power bank"], ["128 wet Ag/AgCl electrodes and conductive gel", ""],
    ["2 ear-clip electrodes", "reference and ground, on J301"], ["Cap or holder for 128 electrodes", ""],
    ["Laptop that can run on its battery", ""],
  ];
  const [kit, setKit] = useState<boolean[]>(KIT.map(() => false));
  const [fwTab, setFwTab] = useState(0);
  const [mains, setMains] = useState(true);
  const [j301, setJ301] = useState(4);
  const [side, setSide] = useState<"top" | "bottom">("top");
  const [conn, setConn] = useState(0);
  const [gel, setGel] = useState<boolean[]>(() => new Array(128).fill(false));
  const [copied, setCopied] = useState(false);

  /* ---------------- live demo (canvas) ---------------- */
  const traceRef = useRef<HTMLCanvasElement>(null);
  const topoRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ mode, press, band, eyes: 0, math: 0, left: 0, right: 0, ica: 0, blinks: [] as number[], targets: [] as number[], t: 0 });
  useEffect(() => { live.current.mode = mode; live.current.press = press; live.current.band = band; }, [mode, press, band]);

  useEffect(() => {
    let raf = 0, last = performance.now(), visible = true, stopped = false;
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((e) => { visible = e[0].isIntersecting; }) : null;
    if (io && traceRef.current) io.observe(traceRef.current);
    const buf: number[][] = [[], [], [], []];
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const noise = [0, 0, 0, 0];

    // band power field at (x,y) for the current state
    function power(x: number, y: number, which: "alpha" | "beta" | "mu"): number {
      const L = live.current;
      if (which === "alpha") return 0.18 + 0.75 * L.eyes * g2(x, y, 0, 0.62, 0.38) + 0.12 * g2(x, y, 0, 0.6, 0.5);
      if (which === "beta") return 0.15 + 0.7 * L.math * (g2(x, y, 0, -0.35, 0.35) + 0.6 * g2(x, y, 0, 0.05, 0.3)) ;
      // mu: high over both motor areas, drops on the side opposite to the imagined hand
      return 0.15 + 0.7 * (1 - 0.85 * L.right) * g2(x, y, -0.48, 0, 0.22) + 0.7 * (1 - 0.85 * L.left) * g2(x, y, 0.48, 0, 0.22);
    }
    function blinkAmp(x: number, y: number, t: number) {
      const L = live.current; let a = 0;
      L.blinks.forEach((b) => { const d = t - b; if (d > 0 && d < 0.5) a += Math.sin((Math.PI * d) / 0.5); });
      return a * g2(x, y, 0, -1.0, 0.42) * (1 - L.ica);
    }
    function erpAmp(x: number, y: number, t: number) {
      let a = 0;
      live.current.targets.forEach((s) => { const d = t - s; a += Math.exp(-((d - 0.32) ** 2) / (2 * 0.06 ** 2)) - 0.35 * Math.exp(-((d - 0.1) ** 2) / (2 * 0.03 ** 2)); });
      return a * g2(x, y, 0, 0.4, 0.42);
    }
    function sample(lane: string, t: number, i: number) {
      const L = live.current; const [x, y] = SITE[lane];
      noise[i] = noise[i] * 0.85 + (rnd() - 0.5) * 0.5;
      let v = noise[i] * 0.5;
      if (L.mode === "motor") v += power(x, y, "mu") * 1.6 * Math.sin(2 * Math.PI * 10.5 * t + i);
      else v += power(x, y, "alpha") * 1.6 * Math.sin(2 * Math.PI * 10 * t + i * 0.7);
      v += power(x, y, "beta") * 0.7 * Math.sin(2 * Math.PI * 21 * t + i * 1.3);
      v += blinkAmp(x, y, t) * 5;
      v += erpAmp(x, y, t) * 2.6;
      return v;
    }
    function drawTrace() {
      const c = traceRef.current; if (!c) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight;
      if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      const x = c.getContext("2d")!; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
      const dark = document.documentElement.classList.contains("dark");
      const lanes = USES.find((u) => u.id === live.current.mode)!.lanes, lh = H / 4, left = 38;
      x.strokeStyle = dark ? "#2a2a30" : "#ececf0"; x.lineWidth = 1;
      for (let k = 1; k < 4; k++) { const px = left + ((W - left - 6) * k) / 4; x.beginPath(); x.moveTo(px, 6); x.lineTo(px, H - 6); x.stroke(); }
      lanes.forEach((name, i) => {
        x.fillStyle = dark ? "#a1a1aa" : "#86868b"; x.font = "600 11px Inter, system-ui, sans-serif"; x.fillText(name, 8, lh * i + lh / 2 + 4);
        const b = buf[i]; if (!b.length) return;
        x.strokeStyle = "#0071e3"; x.lineWidth = 1.3; x.beginPath();
        const n = b.length, sx = (W - left - 6) / (n - 1);
        for (let k = 0; k < n; k++) { const yy = lh * i + lh / 2 - Math.max(-2.2, Math.min(2.2, b[k])) * (lh / 5.2); if (k) x.lineTo(left + k * sx, yy); else x.moveTo(left, yy); }
        x.stroke();
      });
    }
    function drawTopo() {
      const c = topoRef.current; if (!c) return;
      const S = 200, N = 64, x = c.getContext("2d")!, L = live.current, t = L.t;
      const img = x.createImageData(N, N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = (i / (N - 1)) * 2 - 1, v = (j / (N - 1)) * 2 - 1, k = (j * N + i) * 4;
        if (u * u + v * v > 1) { img.data[k + 3] = 0; continue; }
        let val: number;
        if (L.mode === "motor") val = power(u, v, "mu");
        else if (L.mode === "blink") val = 0.12 + Math.min(1, blinkAmp(u, v, t)) * 0.9;
        else if (L.mode === "erp") val = 0.25 + erpAmp(u, v, t) * 0.7;
        else val = power(u, v, L.band);
        const [r, g, b] = cmap(val); img.data[k] = r; img.data[k + 1] = g; img.data[k + 2] = b; img.data[k + 3] = 255;
      }
      const off = document.createElement("canvas"); off.width = N; off.height = N; off.getContext("2d")!.putImageData(img, 0, 0);
      x.clearRect(0, 0, S, S); x.save(); x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 8, 0, Math.PI * 2); x.clip();
      x.imageSmoothingEnabled = true; x.drawImage(off, 8, 8, S - 16, S - 16); x.restore();
      x.strokeStyle = "#c9ccd5"; x.lineWidth = 1.5; x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 8, 0, Math.PI * 2); x.stroke();
      x.fillStyle = "rgba(29,29,31,.55)";
      head.forEach((p) => { x.beginPath(); x.arc(S / 2 + p.x * (S / 2 - 12), S / 2 + p.y * (S / 2 - 12), 1.4, 0, 6.283); x.fill(); });
    }
    const loop = (now: number) => {
      if (stopped) return;
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!visible) return;
      const L = live.current, P = L.press, k = 1 - Math.exp(-dt * 3);
      L.eyes += ((P.eyes ? 1 : 0) - L.eyes) * k; L.math += ((P.math ? 1 : 0) - L.math) * k;
      L.left += ((P.left ? 1 : 0) - L.left) * k; L.right += ((P.right ? 1 : 0) - L.right) * k;
      L.ica += ((P.ica ? 1 : 0) - L.ica) * k;
      const steps = Math.max(1, Math.round(dt * 250));
      for (let s = 0; s < steps; s++) {
        L.t += 1 / 250;
        if (L.mode === "blink" && !P.blink && Math.random() < 0.0016) L.blinks.push(L.t);
        const lanes = USES.find((u) => u.id === L.mode)!.lanes;
        lanes.forEach((ln, i) => { buf[i].push(sample(ln, L.t, i)); if (buf[i].length > 750) buf[i].shift(); });
      }
      L.blinks = L.blinks.filter((b) => L.t - b < 1); L.targets = L.targets.filter((b) => L.t - b < 1.2);
      drawTrace(); drawTopo();
    };
    raf = requestAnimationFrame(loop);
    return () => { stopped = true; cancelAnimationFrame(raf); io?.disconnect(); };
  }, [head]);

  function pressCtl(k: string) {
    const L = live.current;
    if (k === "blink") { L.blinks.push(L.t); return; }
    if (k === "target") { L.targets.push(L.t); return; }
    setPress((p) => {
      const n = { ...p, [k]: !p[k] };
      if (k === "left" && n.left) n.right = false;
      if (k === "right" && n.right) n.left = false;
      return n;
    });
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
      const hit = use.ctl.find((c) => c[2].toLowerCase() === e.key.toLowerCase());
      if (hit) pressCtl(hit[0]);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [use]);

  const kitN = kit.filter(Boolean).length, gelN = gel.filter(Boolean).length;
  const C = CONNS[conn];

  /* ---------------- pin rows for the selected connector (J201 pattern) ---------------- */
  function pinCell(pin: number) {
    let cls = "nc", top = "–";
    if (pin % 2 === 1) { if (pin === 19 || pin === 39) { cls = "gnd"; top = "GND"; } else { cls = "ref"; top = "REF"; } }
    else if (pin === 20 || pin === 40) { cls = "v33"; top = "3V3"; }
    else if (pin >= 4 && pin <= 18) { cls = "ch"; top = String(C.a + (18 - pin) / 2); }
    else if (pin >= 24 && pin <= 38) { cls = "ch"; top = String(C.b + (38 - pin) / 2); }
    return <div key={pin} className={`pin ${cls}`} title={`pin ${pin}`}>{top}<small>{pin}</small></div>;
  }
  const outer = Array.from({ length: 20 }, (_, i) => 40 - 2 * i);
  const inner = outer.map((p) => p - 1);

  /* ---------------- real board renders (3D model from the Gerbers) for steps 4 and 5 ----------------
     Images: 1760 px source = 73.33 mm square, board origin in the centre (24 px/mm).
     Bottom view is "seen from below", like the channel map in the repo. Boxes are in view mm. */
  const VIEW_MM = 1760 / 24;
  const pct = (mm: number) => `${((mm + VIEW_MM / 2) / VIEW_MM) * 100}%`;
  const BOX: Record<Conn["pos"], { x0: number; x1: number; y0: number; y1: number; lx: number; ly: number }> = {
    n: { x0: -12.9, x1: 12.9, y0: 27.3, y1: 33.6, lx: 0, ly: 23.5 },
    s: { x0: -12.9, x1: 12.9, y0: -33.6, y1: -27.3, lx: 0, ly: -23.5 },
    w: { x0: -33.6, x1: -27.3, y0: -12.9, y1: 12.9, lx: -21.5, ly: 0 },
    e: { x0: 27.3, x1: 33.6, y0: -12.9, y1: 12.9, lx: 21.5, ly: 0 },
  };
  function renderBoard() {
    return (
      <div className="realboard" role="group" aria-label={`IronBCI-128 ${side} side, 3D model from the Gerber files`}>
        <Image src={`/products/ironbci-128/guide-board-${side}.webp`} alt={`IronBCI-128 ${side === "top" ? "top side" : "bottom side, seen from below"}`} fill sizes="(max-width: 1023px) 92vw, 520px" />
        {CONNS.map((c, i) => {
          if (c.side !== side) return null;
          const bx = BOX[c.pos], on = i === conn;
          return (
            <button key={c.id} type="button" className={`cbox${on ? " on" : ""}`} style={{
              ["--bc" as string]: c.color, left: pct(bx.x0), right: `calc(100% - ${pct(bx.x1)})`,
              top: pct(-bx.y1), bottom: `calc(100% - ${pct(-bx.y0)})`,
            }} aria-pressed={on} aria-label={`${c.id}: channels ${rng(c.a)} and ${rng(c.b)}`} onClick={() => setConn(i)} />
          );
        })}
        {CONNS.map((c, i) => {
          if (c.side !== side) return null;
          const bx = BOX[c.pos];
          return (
            <span key={c.id + "l"} className={`clabel${i === conn ? " on" : ""}`} style={{ ["--bc" as string]: c.color, left: pct(bx.lx), top: pct(-bx.ly) }}>
              <b>{c.id}</b>{rng(c.a)} · {rng(c.b)}
            </span>
          );
        })}
        <span className="sidetag">{side === "top" ? "TOP side" : "BOTTOM side · seen from below"}</span>
      </div>
    );
  }

  const FW = [
    `git clone https://github.com/pieeg-club/IronBCI-128\ncd IronBCI-128/firmware\n\n# ready-to-flash .hex  +  STM32CubeIDE project`,
    `# service only — ST-LINK on J1 (SWDIO, SWCLK, NRST)\n#                  + J2 (GND, 3.3 V sense)\n# STM32CubeProgrammer → ST-LINK → SWD → Under reset\n#   → Connect → open .hex → Download → SW2 (RESET)`,
  ];

  const J301: Record<number, { cls: string; t: string; d: string; warn?: boolean }> = {
    1: { cls: "gnd sq", t: "Pin 1 · Ear clip 2 = GROUND", d: "Ground of the isolated EEG side. It also does the bias job: the board has no separate BIAS/DRL output. Right earlobe, for example." },
    2: { cls: "", t: "Pin 2 · not used", d: "Leave it free." },
    3: { cls: "v33", t: "Pin 3 · 3.3 V — never connect", d: "Supply voltage, right next to pin 4. Nothing goes here.", warn: true },
    4: { cls: "ref", t: "Pin 4 · Ear clip 1 = REFERENCE", d: "Joined on the board to all 128 reference (−) inputs. Every channel is measured against this ear. Left earlobe, for example." },
    5: { cls: "", t: "Pin 5 · not used", d: "Leave it free." }, 6: { cls: "", t: "Pin 6 · not used", d: "Leave it free." },
    7: { cls: "", t: "Pin 7 · not used", d: "Leave it free." }, 8: { cls: "", t: "Pin 8 · not used", d: "Leave it free." },
  };
  const jp = J301[j301];

  return (
    <section id="ironbci128-guide" aria-label="IronBCI-128: where to use it and how to set it up" style={{ ["--sig" as string]: "#0071e3" }}>
      <div className="ibg-wrap">
        <div className="ibg-kicker">Interactive guide</div>

        {/* ============ WHERE ============ */}
        <section id="where">
          <div className="sec-head">
            <h2>Where to use it</h2>
            <p>128 channels is high-density EEG: maps with real detail, cleaner BCI control, artifact removal with room to spare and full ERP shapes. Pick a use case and try the live demo.</p>
          </div>
          <div className="uses">
            <ul className="use-list" role="tablist" aria-label="Use cases">
              {USES.map((u) => (
                <li key={u.id}>
                  <button role="tab" aria-selected={mode === u.id} tabIndex={mode === u.id ? 0 : -1} onClick={() => { setMode(u.id); setPress({}); }}>
                    <i /><b>{u.title}</b><span>{u.sub}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="use-stage">
              <div className="body-col">
                <svg className="head128" viewBox="0 0 300 320" role="img" aria-label="128 electrode positions on the head">
                  <HeadOutline />
                  <text x="150" y="18" textAnchor="middle" fontSize="10" fill="#86868b">Nose</text>
                  <text x="16" y="150" fontSize="10" fontWeight="700" fill="#6e6e73">REF</text>
                  <text x="284" y="150" textAnchor="end" fontSize="10" fontWeight="700" fill="#6e6e73">GND</text>
                  {head.map((p, i) => {
                    const near = (n: string) => { const s = SITE[n]; return Math.hypot(p.x - s[0], p.y - s[1]) < 0.3; };
                    const hot = mode === "motor" ? near("C3") || near("C4") : mode === "blink" ? p.y < -0.55 : mode === "erp" ? near("Pz") : true;
                    return <circle key={i} cx={+(150 + p.x * 118).toFixed(2)} cy={+(164 + p.y * 118).toFixed(2)} r="4.2" fill={hot ? "#0071e3" : "#b8c2d6"} stroke="#fff" strokeWidth="1.2" />;
                  })}
                </svg>
                <p className="body-cap"><b>{use.cap}</b>, wet Ag/AgCl, with reference and ground on the ears. Example layout.</p>
              </div>
              <div className="demo" role="tabpanel">
                <div>
                  <span className="sig"><i />{use.sig}</span>
                  <h3>{use.title}</h3>
                </div>
                <p className="lead">{use.lead}</p>
                <div className="controls">
                  {use.ctl.map(([k, label, key]) => (
                    <button key={k} className="ctl" aria-pressed={!!press[k]} onClick={() => pressCtl(k)}>
                      {label} <span className="k">{key}</span>
                    </button>
                  ))}
                </div>
                <canvas ref={traceRef} id="demoCanvas" style={{ height: 190 }} />
                <div className="readout">
                  <div className="row-flex" style={{ alignItems: "center" }}>
                    <canvas ref={topoRef} id="topo" width={200} height={200} style={{ width: 200, height: 200 }} />
                    <div style={{ display: "grid", gap: 10 }}>
                      {mode === "maps" && (
                        <div className="seg-mini" role="group" aria-label="Band">
                          <button aria-pressed={band === "alpha"} onClick={() => setBand("alpha")}>Alpha, 8 to 13 Hz</button>
                          <button aria-pressed={band === "beta"} onClick={() => setBand("beta")}>Beta, 13 to 30 Hz</button>
                        </div>
                      )}
                      {mode === "motor" && <p className="muted" style={{ margin: 0 }}><b>Mu rhythm, 8 to 12 Hz</b></p>}
                      {mode === "blink" && <p className="muted" style={{ margin: 0 }}><b>Blink amplitude</b>{press.ica ? " · eye component removed" : ""}</p>}
                      {mode === "erp" && <p className="muted" style={{ margin: 0 }}><b>ERP amplitude, live</b></p>}
                      <div className="legend"><span>Low</span><i /><span>High</span></div>
                      <p className="muted" style={{ margin: 0, maxWidth: "34ch" }}>{use.note}</p>
                    </div>
                  </div>
                </div>
                <div className="with"><span>Use it with</span>{use.chips.map((c) => <span key={c} className="chip">{c}</span>)}</div>
                <p className="sim-note">Simulated signal to show the effect. Real recordings are noisier.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ============ HOW ============ */}
        <section id="how">
          <div className="sec-head">
            <h2>How to set it up</h2>
            <p>Two USB cables, two ear clips, eight electrode connectors and 128 gelled electrodes. Seven steps, with the wiring for every pin.</p>
          </div>
          <div className="howto-anim">
            <video
              src="/products/ironbci-128/how-to-connect-electrodes.mp4"
              poster="/products/ironbci-128/how-to-connect-electrodes-poster.jpg"
              autoPlay muted loop playsInline preload="metadata"
              aria-label="Animation: how to connect the ear clips and 128 electrodes to IronBCI-128"
            />
            <div className="howto-text">
              <span className="sig"><i />Animated wiring guide · 24 s</span>
              <h3>How to connect the electrodes</h3>
              <ol>
                <li>Reference ear clip to <b>J301 pin 4</b>, ground (bias) ear clip to <b>J301 pin 1</b>.</li>
                <li>One electrode per <b>red outer-row pin</b> of J201–J208, 16 per connector.</li>
                <li>Top side first (Ch 1–64), then turn the board over (Ch 65–128).</li>
                <li>Never connect J301 pin 3 or pins 20 / 40 of any connector (3.3 V).</li>
              </ol>
              <div className="howto-links">
                <a href="/docs/ironbci-128/IRB128-PIN-004_IronBCI-128_Connector_Pinout_Electrode_Guide.pdf" target="_blank" rel="noopener">Pinout &amp; Electrode Guide (PDF)</a>
                <a href="/docs/ironbci-128/IRB128-QSG-005_IronBCI-128_Quick_Start_Power_Service_Guide.pdf" target="_blank" rel="noopener">Quick Start, Power &amp; Service (PDF)</a>
                <a href="/products/ironbci-128/how-to-connect-electrodes.gif" download>Download the GIF</a>
              </div>
            </div>
          </div>
          <ol className="steps">
            {/* 1 */}
            <li className={`step${kitN === KIT.length ? " done" : ""}`}>
              <div className="num">1</div>
              <div className="step-body">
                <div>
                  <h3>Gather the kit</h3>
                  <p>IronBCI-128 connects straight to a laptop. It needs two separate micro-USB cables: one only powers the board, the other carries the data.</p>
                  <p className="progress"><b>{kitN} of {KIT.length}</b> ready</p>
                </div>
                <ul className="tick">
                  {KIT.map(([t, s], i) => (
                    <li key={t}><label>
                      <input type="checkbox" checked={kit[i]} onChange={() => setKit((k) => k.map((v, j) => (j === i ? !v : v)))} />
                      <span>{t}{s && <small>{s}</small>}</span>
                    </label></li>
                  ))}
                </ul>
              </div>
            </li>

            {/* 2 */}
            <li className="step">
              <div className="num">2</div>
              <div className="step-body">
                <div>
                  <h3>Firmware: already installed</h3>
                  <p>IronBCI-128 ships with its firmware already programmed, so there is nothing to flash before your first recording. The firmware sends channels in order Ch 1 to Ch 128.</p>
                  <p className="muted">Reprogramming is for service only, for example a firmware update from PiEEG. It uses an ST-LINK on the SWD pads J1 / J2 next to the RESET (SW2) and BOOT0 (SW1) buttons. Step by step: <a href="/docs/ironbci-128/IRB128-QSG-005_IronBCI-128_Quick_Start_Power_Service_Guide.pdf" target="_blank" rel="noopener">Quick Start, Power &amp; Service Guide (PDF)</a>.</p>
                </div>
                <div className="code">
                  <div className="tabs" role="tablist">
                    {["Firmware files", "Service reflash"].map((t, i) => (
                      <button key={t} role="tab" aria-selected={fwTab === i} onClick={() => setFwTab(i)}>{t}</button>
                    ))}
                  </div>
                  <button className="copy" onClick={() => { navigator.clipboard?.writeText(FW[fwTab]); setCopied(true); setTimeout(() => setCopied(false), 1200); }}>{copied ? "Copied" : "Copy"}</button>
                  <pre>{FW[fwTab].split("\n").map((l, i) => <span key={i} className={l.startsWith("#") ? "c" : undefined}>{l}{"\n"}</span>)}</pre>
                </div>
              </div>
            </li>

            {/* 3 */}
            <li className="step">
              <div className="num">3</div>
              <div className="step-body">
                <div>
                  <h3>Power and data, laptop off the mains</h3>
                  <p>Plug <b>cable 1</b> into <b>J103</b>: it powers the board through an isolated SN6505B DC/DC and transformer. Plug <b>cable 2</b> into <b>J99</b> on the bottom side: data goes to the laptop through an ADuM3160 USB isolator. Both are needed.</p>
                  <p>Then <b>unplug the laptop&apos;s charger</b>. The board isn&apos;t certified to medical isolation standards, so the laptop must run on its battery while electrodes are on a person.</p>
                  <div className="seg-mini" role="group" aria-label="Laptop power">
                    <button aria-pressed={mains} onClick={() => setMains(true)}>Laptop on the charger</button>
                    <button aria-pressed={!mains} onClick={() => setMains(false)}>Laptop on battery</button>
                  </div>
                </div>
                <div>
                  <svg className="panel" viewBox="0 0 500 200" role="img" aria-label="Power and data wiring">
                    <rect x="14" y="34" width="92" height="38" rx="8" fill="#1d2127" stroke="#3a3f47" />
                    <text x="60" y="57" textAnchor="middle" fontSize="12" fill="#e6e9ee">5 V USB</text>
                    <line x1="106" y1="53" x2="178" y2="53" stroke="#30c46b" strokeWidth="3" />
                    <text x="142" y="45" textAnchor="middle" fontSize="11" fill="#30c46b">J103 power</text>
                    <polygon points="210,22 270,22 292,44 292,140 270,162 210,162 188,140 188,44" fill="#4b1f8c" stroke="#7b4fd0" />
                    <text x="240" y="88" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">IronBCI-128</text>
                    <text x="240" y="104" textAnchor="middle" fontSize="9.5" fill="#d8c8ff">isolated EEG side</text>
                    <circle cx="240" cy="190" r="0" />
                    <text x="240" y="16" textAnchor="middle" fontSize="10" fill="#9aa2ad">person · 128 electrodes</text>
                    <line x1="292" y1="110" x2="372" y2="110" stroke="#4c8dff" strokeWidth="3" />
                    <text x="332" y="102" textAnchor="middle" fontSize="11" fill="#4c8dff">J99 data</text>
                    <rect x="372" y="88" width="104" height="44" rx="8" fill="#1d2127" stroke="#3a3f47" />
                    <text x="424" y="115" textAnchor="middle" fontSize="12" fill="#e6e9ee">Laptop</text>
                    {mains ? (
                      <g>
                        <path d="M450 132 Q458 170 488 176" stroke="#e5484d" strokeWidth="3" fill="none" />
                        <rect x="476" y="168" width="18" height="18" rx="3" fill="none" stroke="#e5484d" strokeWidth="2" />
                        <text x="440" y="190" textAnchor="end" fontSize="11" fill="#e5484d">mains</text>
                      </g>
                    ) : (
                      <text x="424" y="152" textAnchor="middle" fontSize="11" fill="#30c46b">on battery</text>
                    )}
                  </svg>
                  <p className={`verdict${mains ? " bad" : " good"}`}>
                    {mains ? <><b>Not safe.</b> The laptop links the person to the mains, and every channel picks up 50 or 60 Hz hum. Unplug the charger.</> : <><b>Isolated.</b> Power and data both cross isolation barriers and the laptop isn&apos;t on the mains. Ready for electrodes.</>}
                  </p>
                </div>
              </div>
            </li>

            {/* 4 */}
            <li className="step">
              <div className="num">4</div>
              <div className="step-body">
                <div>
                  <h3>Clip the reference and ground</h3>
                  <p>J301 is a small 2×4 socket (1.27 mm pitch) on the top side. Only two pins are used: <b>pin 4</b> for the reference ear clip and <b>pin 1</b> for the ground ear clip.</p>
                  <p className="muted">All 128 negative inputs are joined on the board, so every channel is measured against the reference ear. Tap a pin to see what it does.</p>
                </div>
                <div>
                <div className="j301">
                  <div className="sock" role="group" aria-label="J301 pins">
                    {[7, 8, 5, 6, 3, 4, 1, 2].map((n) => (
                      <button key={n} className={`${J301[n].cls}${j301 === n ? " on" : ""}`} aria-pressed={j301 === n} onClick={() => setJ301(n)}>{n}</button>
                    ))}
                  </div>
                  <div className={`info${jp.warn ? " warn" : ""}`}><b>{jp.t}</b>{jp.d}</div>
                </div>
                <div className="locator" aria-label="Where J301 is on the top side">
                  <div className="loc-img" style={{ backgroundImage: "url(/products/ironbci-128/guide-board-top.webp)" }} />
                  <span className="loc-ring" />
                  <span className="loc-tag">J301 · top side, between the ADCs on the right</span>
                </div>
                </div>
              </div>
            </li>

            {/* 5 */}
            <li className="step">
              <div className="num">5</div>
              <div className="step-body">
                <div>
                  <h3>Connect 128 electrodes to eight connectors</h3>
                  <p>Eight 2×20-pin connectors (1.27 mm pitch) hold 16 electrodes each: four on the top side (J201, J203, J205, J207) and four on the bottom (J202, J204, J206, J208). One wire goes to each red pin.</p>
                  <div className="seg-mini" role="group" aria-label="Board side">
                    <button aria-pressed={side === "top"} onClick={() => { setSide("top"); setConn(0); }}>Top side</button>
                    <button aria-pressed={side === "bottom"} onClick={() => { setSide("bottom"); setConn(4); }}>Bottom side</button>
                  </div>
                  <div className="connlist">
                    {CONNS.map((c, i) => (
                      <div key={c.id} tabIndex={0} className={i === conn ? "on" : ""} style={{ ["--bc" as string]: c.color }}
                        onClick={() => { setConn(i); setSide(c.side); }}
                        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setConn(i); setSide(c.side); } }}>
                        <i /><b>{c.id} · {c.side}</b><span>Ch {rng(c.a)} and {rng(c.b)}</span>
                      </div>
                    ))}
                  </div>
                  <p className="muted" style={{ marginTop: 12 }}>Never connect anything to <b>pins 20 and 40</b> of any J20x: they carry 3.3 V. Pin layout follows the J201 pinout in the repo; check each connector against the channel map before wiring. Every connector, pin by pin, with the full 128-channel table: <a href="/docs/ironbci-128/IRB128-PIN-004_IronBCI-128_Connector_Pinout_Electrode_Guide.pdf" target="_blank" rel="noopener">Connector Pinout &amp; Electrode Guide (PDF)</a>.</p>
                </div>
                <div>
                  {renderBoard()}
                  <div className="pins" aria-label={`${C.id} pinout`}>
                    <p className="ptitle"><b>{C.id}</b> · channels {rng(C.a)} and {rng(C.b)} · board edge at the bottom</p>
                    <div className="prow">{inner.map(pinCell)}</div>
                    <div className="prow">{outer.map(pinCell)}</div>
                    <div className="plabel"><span>inner row (board centre)</span><span>outer row (board edge) → to the electrodes</span></div>
                    <div className="pkey">
                      <span><i style={{ background: "#e5484d" }} />electrode, number = channel</span>
                      <span><i style={{ background: "#2f6fe4" }} />reference, joined on board</span>
                      <span><i style={{ background: "#000", border: "1px solid #3a3f47" }} />GND</span>
                      <span><i style={{ background: "#fff" }} />3.3 V, never connect</span>
                      <span><i style={{ background: "#3a3f47" }} />not used</span>
                    </div>
                  </div>
                </div>
              </div>
            </li>

            {/* 6 */}
            <li className={`step${gelN === 128 ? " done" : ""}`}>
              <div className="num">6</div>
              <div className="step-body">
                <div>
                  <h3>Gel every electrode</h3>
                  <p>IronBCI-128 is built for wet Ag/AgCl electrodes. Work gel through the hair under each one until it touches the scalp. Click electrodes on the map, or gel a whole connector&apos;s group at once.</p>
                  <p className="muted">128 electrodes take a while. Keep gel off the space between neighbours: a bridge of gel shorts two channels together.</p>
                  <div className="controls">
                    {CONNS.map((c, ci) => (
                      <button key={c.id} className="ctl" style={{ ["--sig" as string]: c.color }}
                        onClick={() => setGel((g) => g.map((v, i) => (head[i].conn === ci ? true : v)))}>
                        <i className="bdot" style={{ background: c.color, width: 8, height: 8, borderRadius: "50%", display: "inline-block" }} />{c.id}
                      </button>
                    ))}
                    <button className="ctl" onClick={() => setGel(new Array(128).fill(false))}>Start again</button>
                  </div>
                  <p className="progress"><b>{gelN} of 128</b> gelled</p>
                </div>
                <svg className="panel gelmap" viewBox="0 0 300 320" role="img" aria-label="Gel map of 128 electrodes">
                  <path d="M134 34 Q150 14 166 34" fill="#2a2e36" />
                  <ellipse cx="22" cy="164" rx="9" ry="26" fill="#2a2e36" /><ellipse cx="278" cy="164" rx="9" ry="26" fill="#2a2e36" />
                  <circle cx="150" cy="164" r="128" fill="#1d2127" stroke="#3a3f47" />
                  {head.map((p, i) => (
                    <circle key={i} cx={+(150 + p.x * 118).toFixed(2)} cy={+(164 + p.y * 118).toFixed(2)} r="5" tabIndex={0}
                      fill={gel[i] ? "#30c46b" : "#1d2127"} stroke={gel[i] ? "#30c46b" : CONNS[p.conn].color} strokeWidth="1.6"
                      onClick={() => setGel((g) => g.map((v, j) => (j === i ? !v : v)))}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setGel((g) => g.map((v, j) => (j === i ? !v : v))); } }}>
                      <title>{`${CONNS[p.conn].id} group`}</title>
                    </circle>
                  ))}
                </svg>
              </div>
            </li>

            {/* 7 */}
            <li className="step">
              <div className="num">7</div>
              <div className="step-body">
                <div>
                  <h3>Check all 128 traces</h3>
                  <p>With the cap on and the person still, every channel should be a gentle line that wanders by a few microvolts. Look at each one before you record.</p>
                  <p className="muted">If many channels sit pinned at the edge with dry or high-offset electrodes, lower the gain from 32 to 8 or 16 in <b>ads131m0x.c</b>.</p>
                </div>
                <table className="ports diag">
                  <tbody>
                    <tr><td>Flat line</td><td>No skin contact. Add gel, reseat the electrode</td></tr>
                    <tr><td>Pinned to the edge</td><td>Bad reference (J301 pin 4), or the gain is too high for the electrodes</td></tr>
                    <tr><td>Thick fuzzy band</td><td>Mains hum. Is the laptop charger still in?</td></tr>
                    <tr><td>All channels identical</td><td>Reference or ground clip problem</td></tr>
                    <tr><td>Two channels identical</td><td>Gel bridge between neighbours</td></tr>
                    <tr><td>A block of 8 is dead</td><td>Connector not seated, check that J20x</td></tr>
                  </tbody>
                </table>
              </div>
            </li>
          </ol>
        </section>

        <section className="safety-band" id="safety">
          <h2>Before you put it on anyone</h2>
          <ul>
            <li>IronBCI-128 is not a medical device and isn&apos;t certified to medical isolation standards. It&apos;s for research and education, never for diagnosis or treatment.</li>
            <li>The laptop receiving the data must run on its battery, unplugged from the mains, while electrodes are on a person.</li>
            <li>The inputs have no protection. Discharge yourself before touching the electrodes.</li>
            <li>Never connect anything to J301 pin 3 or to pins 20 and 40 of any J20x connector. They carry 3.3 V.</li>
            <li>Rinse the gel out of the hair and off the skin afterwards. Stop if the skin becomes irritated.</li>
            <li>Don&apos;t use it with a pacemaker or other implanted device without asking a physician.</li>
          </ul>
        </section>
      </div>
    </section>
  );
}
