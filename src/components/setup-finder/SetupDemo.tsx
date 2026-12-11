"use client";

/**
 * "See how it's used": a compact live demo on the Setup Finder result screen.
 * Picks a scene that fits the recommended device and the visitor's answers:
 *   face  – PiEEG XR mask on the face, expressions → avatar        (same idea as the PiEEG XR store guide)
 *   arm   – EMG band on the forearm, hand moves → robot gripper
 *   head  – EEG electrodes on the head, eyes closed / focus / imagine → band powers
 *   heart – 3 ECG electrodes on the chest, rest / exercise → heart rate
 * Everything is simulated and labelled as such; positions are illustrative.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { Answers } from "./finder-logic";
import { PROFILES } from "./finder-logic";

type SceneId = "face" | "arm" | "head" | "heart";
type Action = { id: string; label: string; w: number[]; note: string };
type Scene = {
  id: SceneId;
  tab: string;
  rows: string[];
  mode: "emg" | "eeg" | "ecg";
  actions: Action[];
  caption: string;
};

const SCENES: Record<SceneId, Scene> = {
  face: {
    id: "face",
    tab: "Face → avatar",
    rows: ["Ch1", "Ch2", "Ch3", "Ch4", "Ch5", "Ch6", "Ch7", "Ch8"],
    mode: "emg",
    caption:
      "Eight pads around the mask read forehead, temple and cheek muscles.",
    actions: [
      {
        id: "neutral",
        label: "Neutral",
        w: [0, 0, 0, 0, 0, 0, 0, 0],
        note: "Relaxed face: all channels quiet.",
      },
      {
        id: "smile",
        label: "Smile",
        w: [0.95, 0.55, 0.12, 0.1, 0.1, 0.12, 0.55, 0.95],
        note: "Cheek muscles lift: Ch1 + Ch8 peak, temples follow.",
      },
      {
        id: "brows",
        label: "Raise brows",
        w: [0.1, 0.3, 0.9, 0.95, 0.95, 0.9, 0.3, 0.1],
        note: "Forehead muscle: the four top pads light up.",
      },
      {
        id: "jaw",
        label: "Jaw open",
        w: [0.7, 0.95, 0.15, 0.1, 0.1, 0.15, 0.95, 0.7],
        note: "Jaw muscles under the temples: Ch2 + Ch7.",
      },
      {
        id: "winkL",
        label: "Wink left",
        w: [0.08, 0.1, 0.12, 0.1, 0.2, 0.55, 0.9, 0.7],
        note: "Only the left side fires: a reliable button.",
      },
      {
        id: "winkR",
        label: "Wink right",
        w: [0.7, 0.9, 0.55, 0.2, 0.1, 0.12, 0.1, 0.08],
        note: "Only the right side fires: the other button.",
      },
    ],
  },
  arm: {
    id: "arm",
    tab: "Muscle → robot",
    rows: ["Ch1", "Ch2", "Ch3", "Ch4", "Ch5", "Ch6", "Ch7", "Ch8"],
    mode: "emg",
    caption:
      "A band of electrodes around the forearm reads the muscles that move your hand.",
    actions: [
      {
        id: "rest",
        label: "Rest",
        w: [0, 0, 0, 0, 0, 0, 0, 0],
        note: "Hand relaxed: the gripper stays open.",
      },
      {
        id: "fist",
        label: "Make a fist",
        w: [0.9, 1, 0.85, 0.5, 0.35, 0.4, 0.6, 0.8],
        note: "Flexors on the palm side fire: the gripper closes.",
      },
      {
        id: "up",
        label: "Wrist up",
        w: [0.15, 0.1, 0.2, 0.7, 1, 0.9, 0.35, 0.2],
        note: "Extensors on the back of the arm: the arm lifts.",
      },
      {
        id: "down",
        label: "Wrist down",
        w: [0.85, 0.7, 0.4, 0.15, 0.1, 0.15, 0.45, 0.9],
        note: "Flexors only: the arm lowers.",
      },
      {
        id: "pinch",
        label: "Pinch",
        w: [0.25, 0.75, 0.4, 0.1, 0.15, 0.2, 0.1, 0.2],
        note: "Small, local pattern: fine grip.",
      },
    ],
  },
  head: {
    id: "head",
    tab: "Brain → focus & BCI",
    rows: ["Fp1", "Fp2", "C3", "C4", "P3", "P4", "O1", "O2"],
    mode: "eeg",
    caption:
      "Electrodes in a cap over the head read brain rhythms a few microvolts tall.",
    actions: [
      {
        id: "open",
        label: "Eyes open",
        w: [0, 0, 0, 0, 0, 0, 0, 0],
        note: "Busy, low-amplitude EEG everywhere.",
      },
      {
        id: "closed",
        label: "Close eyes",
        w: [0.1, 0.1, 0.25, 0.25, 0.6, 0.6, 1, 1],
        note: "Alpha (10 Hz) grows at the back of the head: O1, O2.",
      },
      {
        id: "focus",
        label: "Focus hard",
        w: [0.9, 0.9, 0.5, 0.5, 0.25, 0.25, 0.1, 0.1],
        note: "Beta rises over the front: a focus score for games.",
      },
      {
        id: "blink",
        label: "Blink",
        w: [1, 1, 0.2, 0.2, 0, 0, 0, 0],
        note: "Blinks make big spikes on Fp1 / Fp2 only.",
      },
      {
        id: "left",
        label: "Imagine left hand",
        // negative = the motor (mu) rhythm is suppressed there
        w: [0, 0, 0, -0.9, 0, -0.3, 0, 0],
        note: "The 10 Hz motor rhythm over C4 (right brain) fades: a BCI ‘left’ command.",
      },
      {
        id: "right",
        label: "Imagine right hand",
        w: [0, 0, -0.9, 0, -0.3, 0, 0, 0],
        note: "The motor rhythm over C3 (left brain) fades: ‘right’.",
      },
    ],
  },
  heart: {
    id: "heart",
    tab: "Heart → BPM",
    rows: ["Lead I", "Lead II", "Lead III"],
    mode: "ecg",
    caption:
      "Three electrodes on the chest (right arm, left arm, left leg) give three ECG leads.",
    actions: [
      {
        id: "rest",
        label: "Rest",
        w: [62],
        note: "Calm heartbeat, about 62 bpm.",
      },
      {
        id: "walk",
        label: "Walk",
        w: [88],
        note: "Heart rate climbs with effort.",
      },
      {
        id: "run",
        label: "Sprint",
        w: [148],
        note: "High effort: watch the beats bunch up.",
      },
      {
        id: "breathe",
        label: "Slow breath",
        w: [70],
        note: "Heart rate swings with each breath (HRV).",
      },
    ],
  },
};

/** Which scenes fit this device + these answers, best first. */
export function scenesFor(slug: string, a: Answers): SceneId[] {
  const p = PROFILES[slug];
  const out: SceneId[] = [];
  const want = (s: SceneId) => !out.includes(s) && out.push(s);
  if (slug === "pieeg-xr" || slug === "xr-16" || a.face) want("face");
  if (a.signals.includes("ECG") && p.signals.includes("ECG")) want("heart");
  if (slug === "aura-emg") want("arm");
  if (
    a.signals.includes("EMG") ||
    a.goals.includes("robotics") ||
    a.goals.includes("sports")
  )
    if (p.signals.includes("EMG") && !p.signals.every((s) => s === "EEG"))
      want(slug === "pieeg-xr" || slug === "xr-16" ? "face" : "arm");
  if (p.signals.includes("EEG") && slug !== "aura-emg") want("head");
  if (p.signals.includes("EMG") && slug !== "pieeg-xr" && slug !== "xr-16")
    want("arm");
  if (p.signals.includes("ECG")) want("heart");
  return out.slice(0, 3);
}

// ─── signal model ────────────────────────────────────────────────────────────
const hash = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
function sampleRow(scene: Scene, w: number[], ch: number, t: number): number {
  if (scene.mode === "emg") {
    const base = 0.05 + 0.95 * (w[ch] ?? 0);
    return (hash(Math.floor(t * 700) * 31 + ch * 977) * 2 - 1) * base * 0.95;
  }
  if (scene.mode === "eeg") {
    const k = w[ch] ?? 0;
    // C3 / C4 (and a little P3 / P4) carry a resting motor rhythm that fades when you imagine moving
    const mu =
      (ch === 2 || ch === 3 ? 0.45 : ch === 4 || ch === 5 ? 0.15 : 0) *
      Math.sin(2 * Math.PI * 10.5 * t + ch);
    if (k < 0)
      return (
        (1 + 0.85 * k) * mu +
        0.12 * Math.sin(2 * Math.PI * (17 + ch * 0.7) * t + ch * 2) +
        0.1 * (hash(Math.floor(t * 250) + ch * 99) * 2 - 1)
      );
    const bg =
      mu +
      0.22 * Math.sin(2 * Math.PI * (6 + ch) * t + ch) +
      0.16 * Math.sin(2 * Math.PI * (17 + ch * 0.7) * t + ch * 2) +
      0.12 * (hash(Math.floor(t * 250) + ch * 99) * 2 - 1);
    return bg + k * 0.7 * Math.sin(2 * Math.PI * 10 * t + ch * 0.3);
  }
  // ecg: heart rate in w[0]
  const bpm = w[0] ?? 62,
    period = 60 / bpm,
    ph = (t % period) / period;
  const g = (x: number, m: number, s: number) =>
    Math.exp(-((x - m) ** 2) / (2 * s * s));
  const gain = [1, 1.25, 0.55][ch] ?? 1;
  return (
    gain *
      (0.12 * g(ph, 0.16, 0.03) +
        0.95 * g(ph, 0.3, 0.012) -
        0.22 * g(ph, 0.33, 0.012) +
        0.25 * g(ph, 0.55, 0.05)) -
    0.3 +
    0.02 * (hash(Math.floor(t * 300) + ch) - 0.5)
  );
}

// ─── figures ─────────────────────────────────────────────────────────────────
// Pad positions in the viewBox below, placed on guide-person.webp (cheeks, temples, forehead)
const FACE_EL = [
  [297, 177],
  [291, 158],
  [297, 139],
  [315, 129],
  [345, 129],
  [363, 139],
  [369, 158],
  [363, 177],
];
const HEAD_EL: Record<string, [number, number]> = {
  Fp1: [84, 40],
  Fp2: [116, 40],
  C3: [66, 100],
  C4: [134, 100],
  P3: [74, 140],
  P4: [126, 140],
  O1: [88, 168],
  O2: [112, 168],
};

function Figure({
  scene,
  w,
  nCh,
  action,
}: {
  scene: Scene;
  w: number[];
  nCh: number;
  action: string;
}) {
  if (scene.id === "face")
    return (
      <svg
        viewBox="252 92 156 150"
        className="sd-fig"
        role="img"
        aria-label="Electrodes on the face"
      >
        <image
          x="60"
          y="42"
          width="540"
          height="640"
          preserveAspectRatio="none"
          href="/products/pieeg-xr/guide-person.webp"
        />
        <path
          d="M289 182 C284 160 286 132 306 126 C318 121 342 121 354 126 C374 132 376 160 371 182"
          className="sd-mask"
        />
        {FACE_EL.map(([x, y], i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={3 + 8 * w[i]}
              className="sd-glow"
              style={{ opacity: 0.15 + 0.55 * w[i] }}
            />
            <circle
              cx={x}
              cy={y}
              r={3.2}
              className={`sd-el${w[i] > 0.5 ? " hot" : ""}`}
            />
          </g>
        ))}
        <path
          d="M326 120l3 3-3 3-3-3zM334 120l3 3-3 3-3-3z"
          className="sd-ref"
        />
      </svg>
    );
  if (scene.id === "head")
    return (
      <svg
        viewBox="0 0 200 200"
        className="sd-fig"
        role="img"
        aria-label="EEG electrodes on the head, seen from above"
      >
        <path d="M92 14 L100 2 L108 14" className="sd-line" />
        <ellipse cx="12" cy="100" rx="7" ry="16" className="sd-skin" />
        <ellipse cx="188" cy="100" rx="7" ry="16" className="sd-skin" />
        <circle cx="100" cy="100" r="86" className="sd-skin" />
        {Object.entries(HEAD_EL).map(([id, [x, y]], i) => (
          <g key={id} style={{ opacity: i < nCh ? 1 : 0.25 }}>
            <circle
              cx={x}
              cy={y}
              r={7 + 9 * w[i]}
              className="sd-glow"
              style={{ opacity: 0.12 + 0.6 * w[i] }}
            />
            <circle
              cx={x}
              cy={y}
              r={6.5}
              className={`sd-el${w[i] > 0.5 ? " hot" : ""}`}
            />
            <text x={x} y={y + 18} className="sd-t">
              {id}
            </text>
          </g>
        ))}
        <text
          x="124"
          y="12"
          className="sd-t dim"
          style={{ textAnchor: "start" }}
        >
          nose / front
        </text>
      </svg>
    );
  if (scene.id === "arm") {
    const closed = action === "fist" ? 1 : action === "pinch" ? 0.6 : 0;
    const lift = action === "up" ? -16 : action === "down" ? 14 : 0;
    const finger = (i: number) =>
      action === "fist" ? 6 : action === "pinch" && i < 2 ? 10 : 22;
    return (
      <svg
        viewBox="0 0 200 200"
        className="sd-fig"
        role="img"
        aria-label="EMG band on the forearm driving a robot gripper"
      >
        <g transform="translate(-14 -44) scale(1.28)">
          {/* forearm + hand */}
          <path
            d="M6 150 L104 134 C110 133 112 160 106 161 L6 178 Z"
            className="sd-skin"
          />
          <g transform={`rotate(${lift} 106 148)`}>
            <rect
              x="104"
              y="132"
              width="26"
              height="30"
              rx="9"
              className="sd-skin"
            />
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={i}
                x="126"
                y={133 + i * 7}
                width={finger(i)}
                height="6"
                rx="3"
                className="sd-skin sd-finger"
              />
            ))}
          </g>
          {/* EMG band with electrodes */}
          <path d="M46 141 L52 170" className="sd-band" />
          {[0, 1, 2, 3].map((i) => {
            const x = 47 + i * 1.6,
              y = 145 + i * 7;
            const v = Math.max(w[i] ?? 0, w[i + 4] ?? 0);
            return (
              <g
                key={i}
                style={{ opacity: i < Math.min(nCh, 4) || nCh >= 8 ? 1 : 0.3 }}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={3 + 7 * v}
                  className="sd-glow"
                  style={{ opacity: 0.12 + 0.6 * v }}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={3}
                  className={`sd-el${v > 0.5 ? " hot" : ""}`}
                />
              </g>
            );
          })}
        </g>
        <path d="M58 118 C80 96 110 92 134 84" className="sd-wire" />
        {/* robot gripper */}
        <g transform={`translate(146 46) rotate(${lift})`} className="sd-robot">
          <rect x="-7" y="14" width="14" height="44" rx="5" />
          <g transform={`rotate(${-30 + 26 * closed} 0 10)`}>
            <path d="M-2 10 L-18 -14 L-11 -16 L3 6 Z" />
          </g>
          <g transform={`rotate(${30 - 26 * closed} 0 10)`}>
            <path d="M2 10 L18 -14 L11 -16 L-3 6 Z" />
          </g>
          <circle cx="0" cy="12" r="7" />
        </g>
        <text x="146" y="22" className="sd-t dim">
          robot gripper
        </text>
      </svg>
    );
  }
  // heart
  return (
    <svg
      viewBox="0 0 200 200"
      className="sd-fig"
      role="img"
      aria-label="ECG electrodes on the chest"
    >
      <path
        d="M40 40 C70 26 130 26 160 40 L172 120 C150 170 50 170 28 120 Z"
        className="sd-skin"
      />
      {[
        [62, 52, "RA"],
        [138, 52, "LA"],
        [130, 140, "LL"],
      ].map(([x, y, l]) => (
        <g key={l as string}>
          <circle
            cx={x as number}
            cy={y as number}
            r={7}
            className="sd-el hot"
          />
          <text x={x as number} y={(y as number) + 20} className="sd-t">
            {l}
          </text>
        </g>
      ))}
      <path
        className="sd-heart"
        d="M100 108 C90 98 78 92 78 80 C78 72 86 66 93 68 C97 69 99 72 100 75 C101 72 103 69 107 68 C114 66 122 72 122 80 C122 92 110 98 100 108 Z"
        style={{ animationDuration: `${60 / (w[0] || 62)}s` }}
      />
    </svg>
  );
}

function Readout({
  scene,
  action,
  w,
}: {
  scene: Scene;
  action: Action;
  w: number[];
}) {
  if (scene.id === "face") {
    const smile = action.id === "smile",
      brows = action.id === "brows",
      jaw = action.id === "jaw";
    const wl = action.id === "winkL",
      wr = action.id === "winkR";
    return (
      <svg viewBox="0 0 60 60" className="sd-avatar" aria-label="Avatar">
        <circle cx="30" cy="30" r="27" />
        <path
          d={
            brows
              ? "M14 17 Q20 11 26 16 M34 16 Q40 11 46 17"
              : "M15 20 Q20 18 25 20 M35 20 Q40 18 45 20"
          }
          className="f"
        />
        {wr ? (
          <path d="M16 27 Q20 30 24 27" className="f" />
        ) : (
          <circle cx="20" cy="27" r="3" />
        )}
        {wl ? (
          <path d="M36 27 Q40 30 44 27" className="f" />
        ) : (
          <circle cx="40" cy="27" r="3" />
        )}
        {jaw ? (
          <ellipse cx="30" cy="43" rx="6" ry="7" />
        ) : (
          <path
            d={smile ? "M18 38 Q30 50 42 38" : "M21 42 L39 42"}
            className="f"
          />
        )}
      </svg>
    );
  }
  if (scene.id === "head") {
    const alpha = Math.round(20 + 70 * Math.max(w[6], w[7])),
      beta = Math.round(
        18 + 70 * Math.max(w[0], w[1]) * (action.id === "focus" ? 1 : 0.2),
      );
    return (
      <div className="sd-bands">
        {[
          ["Alpha", alpha, "#00bad6"],
          ["Beta", beta, "#5fd3e6"],
        ].map(([l, v, c]) => (
          <div key={l as string}>
            <span>{l}</span>
            <i>
              <i style={{ width: `${v}%`, background: c as string }} />
            </i>
          </div>
        ))}
      </div>
    );
  }
  if (scene.id === "arm") {
    const pct = Math.min(100, Math.round(100 * Math.max(0, ...w.slice(0, 8))));
    return (
      <div className="sd-big">
        <b>{pct}%</b>
        <span>muscle effort</span>
      </div>
    );
  }
  return (
    <div className="sd-big">
      <b>{w[0]}</b>
      <span>bpm</span>
    </div>
  );
}

export default function SetupDemo({
  slug,
  answers,
}: {
  slug: string;
  answers: Answers;
}) {
  const scenes = useMemo(() => scenesFor(slug, answers), [slug, answers]);
  const [sceneId, setSceneId] = useState<SceneId | null>(null);
  const scene =
    SCENES[
      sceneId && scenes.includes(sceneId) ? sceneId : (scenes[0] ?? "head")
    ];
  const [actId, setActId] = useState<string>(scene.actions[1].id);
  const action = scene.actions.find((a) => a.id === actId) ?? scene.actions[1];

  // Auto demo: plays every action, then the next use, on a loop (like a GIF). Any click takes over.
  const STEP_MS = 2600;
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const id = setTimeout(() => {
      const i = scene.actions.findIndex((a) => a.id === action.id);
      if (i < scene.actions.length - 1) setActId(scene.actions[i + 1].id);
      else {
        const next = scenes[(scenes.indexOf(scene.id) + 1) % scenes.length];
        const s2 = SCENES[next];
        setSceneId(next);
        setActId(s2.actions[0].id);
      }
    }, STEP_MS);
    return () => clearTimeout(id);
  }, [auto, scene, action, scenes]);
  const p = PROFILES[slug];
  const nCh = Math.min(scene.rows.length, scene.id === "face" ? 8 : p.channels);
  const rowCount = scene.mode === "ecg" ? 3 : Math.max(1, nCh);
  const rows = useMemo(() => scene.rows.slice(0, rowCount), [scene, rowCount]);

  // animate weights toward the chosen action
  const target = useRef(action.w);
  const cur = useRef<number[]>([...action.w]);
  const [shown, setShown] = useState<number[]>(action.w);
  useEffect(() => {
    target.current = action.w;
    if (scene.mode === "ecg") cur.current = [...action.w];
  }, [action, scene.mode]);

  // values for the picture: 0..1 for muscle/brain scenes (a stale heart rate never shows as 229%)
  const vis =
    scene.mode === "ecg"
      ? shown[0] > 30
        ? shown
        : action.w
      : scene.rows.map((_, i) => Math.min(1, Math.abs(shown[i] ?? 0)));
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0,
      w = 0,
      h = 0,
      lastUi = 0;
    const fit = () => {
      const r = c.getBoundingClientRect(),
        d = Math.min(2, devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      c.width = Math.round(w * d);
      c.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    fit();
    // new scene: start from its own values (never carry a heart rate into muscle channels)
    cur.current =
      scene.mode === "ecg"
        ? [...target.current]
        : scene.rows.map((_, i) => target.current[i] ?? 0);
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = still ? 3 : (now - t0) / 1000 + 3;
      const tw = target.current;
      if (scene.mode !== "ecg")
        cur.current = still
          ? [...tw]
          : cur.current.map((v, i) => v + ((tw[i] ?? 0) - v) * 0.08);
      const W = cur.current;
      ctx.clearRect(0, 0, w, h);
      const n = rows.length,
        rh = h / n,
        pps = w / 2.6;
      rows.forEach((label, ch) => {
        const mid = rh * (ch + 0.5),
          amp = rh * 0.42;
        const hot = scene.mode !== "ecg" && Math.abs(W[ch] ?? 0) > 0.5;
        ctx.fillStyle = hot ? "#00bad6" : "#6b7f99";
        ctx.font = "600 10px system-ui, sans-serif";
        ctx.fillText(label, 4, mid + 3);
        ctx.strokeStyle =
          scene.mode === "ecg"
            ? "#fb7185"
            : scene.mode === "eeg"
              ? "#00bad6"
              : "#fb923c";
        ctx.globalAlpha = scene.mode === "ecg" || hot ? 1 : 0.55;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        for (let x = 44; x <= w; x += 1) {
          const y = mid - amp * sampleRow(scene, W, ch, t - (w - x) / pps);
          if (x === 44) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
      if (now - lastUi > 120) {
        lastUi = now;
        setShown([...W]);
      }
      if (!still) raf = requestAnimationFrame(loop);
    };
    // With "reduce motion" on (e.g. Windows animations off) draw still frames on a slow timer instead,
    // so a resize or a new action never leaves the box empty.
    const slow = still ? setInterval(() => loop(performance.now()), 300) : 0;
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      if (slow) clearInterval(slow);
      ro.disconnect();
    };
  }, [scene, rows]);

  const pick = (id: SceneId) => {
    setAuto(false);
    setSceneId(id);
    const s = SCENES[id];
    setActId(s.actions[1].id);
    cur.current = [...s.actions[1].w];
    target.current = s.actions[1].w;
  };

  return (
    <div className="sd">
      <div className="sd-head">
        <div className="sf-label" style={{ margin: 0 }}>
          See how it’s used
        </div>
        <div className="sd-headr">
          <button
            type="button"
            className={`sd-auto${auto ? " on" : ""}`}
            onClick={() => setAuto((v) => !v)}
            aria-pressed={auto}
          >
            <i />
            {auto ? "Auto demo · pause" : "▶ Auto demo"}
          </button>
          {scenes.length > 1 && (
            <div className="sd-tabs" role="tablist">
              {scenes.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="tab"
                  aria-selected={s === scene.id}
                  className={s === scene.id ? "on" : ""}
                  onClick={() => pick(s)}
                >
                  {SCENES[s].tab}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="sd-grid">
        <div className="sd-left">
          <Figure scene={scene} w={vis} nCh={nCh} action={action.id} />
          <p>{scene.caption}</p>
        </div>
        <div className="sd-right">
          <div className="sd-acts">
            {scene.actions.map((a) => (
              <button
                key={a.id}
                type="button"
                className={a.id === action.id ? "on" : ""}
                onClick={() => {
                  setAuto(false);
                  setActId(a.id);
                }}
              >
                {a.label}
              </button>
            ))}
          </div>
          {auto && (
            <div className="sd-progress" aria-hidden="true">
              <i
                key={`${scene.id}-${action.id}`}
                style={{ animationDuration: `${STEP_MS}ms` }}
              />
            </div>
          )}
          <div className="sd-rec">
            <Readout scene={scene} action={action} w={vis} />
            <div>
              <span>{scene.mode === "ecg" ? "Measured" : "Recognised"}</span>
              <b>{action.label}</b>
              <em>{action.note}</em>
            </div>
          </div>
          <canvas
            ref={canvas}
            className="sd-traces"
            style={{ height: rows.length > 4 ? 150 : 96 }}
            aria-hidden="true"
          />
          <p className="sd-note">
            Simulated signals, illustrative electrode positions.
          </p>
        </div>
      </div>
    </div>
  );
}
