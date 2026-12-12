"use client";

import { useEffect, useRef } from "react";
import type { SceneId } from "./sim";

/* Same person as the home-page hardware bench (body-figure.png + body-shirt.png
   drawn into a 660 × 720 box), zoomed onto the part of the body each scene uses. */
const VIEW: Record<SceneId, [number, number, number, number]> = {
  heart: [168, 228, 324, 336],
  arm: [92, 352, 210, 218],
  head: [246, 58, 168, 174],
};
const FULL: [number, number, number, number] = [60, 30, 540, 660];

const CAP = "M284 154 C281 137 283 116 293 102 C302 88 315 82 330 82 C348 82 362 93 371 111 C378 127 378 142 375 154 C362 145 346 139 330 139 C313 139 297 145 284 154Z";
const HEART_E = [{ id: "RA", x: 266, y: 300, c: "#ef4444" }, { id: "LA", x: 394, y: 300, c: "#f59e0b" }, { id: "LL", x: 386, y: 504, c: "#22c55e" }];
const HEAD_E = [{ id: "Fp1", x: 319, y: 128, ch: 0 }, { id: "Fp2", x: 341, y: 128, ch: 1 }, { id: "C3", x: 298, y: 111, ch: 2 }, { id: "C4", x: 362, y: 111, ch: 3 }];
/* forearm band (subject's right arm = left side of the picture) */
const BAND = { x1: 168, y1: 456, x2: 214, y2: 452 };

export function BodyFigure({ scene, act, eyesClosed, beatRef }: { scene: SceneId; act: number[]; eyesClosed: boolean; beatRef?: React.MutableRefObject<number> }) {
  const svg = useRef<SVGSVGElement>(null);
  const cur = useRef<[number, number, number, number]>(FULL);
  const heart = useRef<SVGGElement>(null);

  // camera: glide the viewBox to the scene's body part
  useEffect(() => {
    let raf = 0; const target = VIEW[scene]; const from = [...cur.current] as [number, number, number, number]; const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 700), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const v = from.map((f, i) => f + (target[i] - f) * e) as [number, number, number, number];
      cur.current = v; svg.current?.setAttribute("viewBox", v.map((n) => n.toFixed(1)).join(" "));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [scene]);

  // heartbeat glow follows the simulator every frame
  useEffect(() => {
    if (scene !== "heart" || !beatRef) return;
    let raf = 0;
    const loop = () => { const b = beatRef.current; if (heart.current) { heart.current.style.transform = `scale(${1 + 0.22 * b})`; heart.current.style.opacity = String(0.45 + 0.55 * b); } raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [scene, beatRef]);

  const glow = (a: number) => (Number.isFinite(a) ? Math.max(0, Math.min(1, a)) : 0);
  const peak = act.length ? Math.max(...act) : 0;
  return (
    <svg ref={svg} className="bs-figure" viewBox={VIEW[scene].join(" ")} role="img" aria-label={`Person wearing ${scene === "heart" ? "three chest ECG electrodes" : scene === "arm" ? "an 8-electrode EMG band on the forearm" : "an EEG cap"}`}>
      <defs>
        <radialGradient id="bs-heartG"><stop offset="0" stopColor="#ff5d6c" stopOpacity=".95" /><stop offset=".6" stopColor="#ef4444" stopOpacity=".45" /><stop offset="1" stopColor="#ef4444" stopOpacity="0" /></radialGradient>
        <radialGradient id="bs-glow"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id="bs-cap" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stopColor="#1b3b78" /><stop offset=".45" stopColor="#2356a3" /><stop offset="1" stopColor="#16366d" /></linearGradient>
        <linearGradient id="bs-lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bc927a" /><stop offset=".5" stopColor="#cfa98e" /><stop offset="1" stopColor="#b18a73" /></linearGradient>
        <clipPath id="bs-shirt"><rect x="55" y="232" width="550" height="450" /></clipPath>
      </defs>
      <image x="60" y="42" width="540" height="640" preserveAspectRatio="none" href="/home/body-figure.png" />
      <image clipPath="url(#bs-shirt)" x="60" y="42" width="540" height="640" preserveAspectRatio="none" href="/home/body-shirt.png" />

      {scene === "heart" && (
        <g>
          <g ref={heart} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            <circle cx="352" cy="338" r="44" fill="url(#bs-heartG)" />
            <path d="M352 362 C330 346 318 334 318 321 C318 311 326 304 335 304 C342 304 348 308 352 314 C356 308 362 304 369 304 C378 304 386 311 386 321 C386 334 374 346 352 362Z" fill="#ff4d5e" opacity=".8" />
          </g>
          {HEART_E.map((e, i) => (
            <g key={e.id}>
              <path d={`M${e.x} ${e.y} C${e.x + (i === 0 ? 30 : -10)} ${e.y + 80} ${470} ${520 - i * 6} ${520} ${600}`} fill="none" stroke={e.c} strokeWidth="2.4" strokeLinecap="round" opacity=".85" />
              <circle cx={e.x} cy={e.y} r="11" fill="#e5e7eb" stroke={e.c} strokeWidth="3" />
              <circle cx={e.x} cy={e.y} r="4" fill={e.c} />
              <text x={e.x} y={e.y - 17} textAnchor="middle" className="bs-elabel">{e.id}</text>
            </g>
          ))}
        </g>
      )}

      {scene === "arm" && (
        <g>
          {/* muscle activity glow under the band */}
          <ellipse cx="192" cy="470" rx={20 + 14 * glow(peak)} ry={34 + 18 * glow(peak)} fill="#f59e0b" opacity={0.08 + 0.4 * glow(peak)} />
          <path d={`M${BAND.x1} ${BAND.y1} L${BAND.x2} ${BAND.y2} L${BAND.x2 - 1} ${BAND.y2 + 18} L${BAND.x1 + 1} ${BAND.y1 + 18}Z`} fill="#111827" stroke="#374151" strokeWidth="1.2" />
          {[0, 1, 2, 3, 4].map((k) => {
            const ch = [6, 7, 0, 1, 2][k]; // channels on the visible (palm-forward) side
            const x = BAND.x1 + 5 + k * 9, y = BAND.y1 + 9 - k * 0.8, a = glow(act[ch] ?? 0);
            return <g key={k}><circle cx={x} cy={y} r={3.6 + 2.6 * a} fill="url(#bs-glow)" opacity={a} /><circle cx={x} cy={y} r="3.2" fill="#d1d5db" stroke="#f59e0b" strokeWidth={0.8 + 1.4 * a} /></g>;
          })}
          <path d={`M${BAND.x2} ${BAND.y2 + 9} C ${BAND.x2 + 30} ${BAND.y2 + 40} ${BAND.x2 + 60} ${BAND.y2 + 60} ${BAND.x2 + 100} ${BAND.y2 + 150}`} fill="none" stroke="#f59e0b" strokeWidth="2" opacity=".8" />
          <text x={BAND.x1 - 4} y={BAND.y1 + 12} textAnchor="end" className="bs-elabel">8-ch band</text>
        </g>
      )}

      {scene === "head" && (
        <g>
          <path d={CAP} fill="url(#bs-cap)" opacity=".94" />
          <g opacity={eyesClosed ? 1 : 0} style={{ transition: "opacity .08s" }}>
            <g transform="translate(313.1 151.2)"><path d="M-8,0 Q0,-5 8,0 Q0,4 -8,0Z" fill="url(#bs-lid)" /><path d="M-7,1 Q0,3 7,1" stroke="#664b40" strokeWidth=".65" fill="none" /></g>
            <g transform="translate(346.1 151.2)"><path d="M-8,0 Q0,-5 8,0 Q0,4 -8,0Z" fill="url(#bs-lid)" /><path d="M-7,1 Q0,3 7,1" stroke="#664b40" strokeWidth=".65" fill="none" /></g>
          </g>
          {HEAD_E.map((e) => {
            const a = glow(act[e.ch] ?? 0);
            return (
              <g key={e.id}>
                <circle cx={e.x} cy={e.y} r={4 + 5 * a} fill="#22d3ee" opacity={0.15 + 0.6 * a} />
                <circle cx={e.x} cy={e.y} r="3.4" fill="#e5e7eb" stroke="#0e7490" strokeWidth="1" />
                <text x={e.x} y={e.y - 5.5} textAnchor="middle" className="bs-elabel sm">{e.id}</text>
              </g>
            );
          })}
          <path d="M376 140 C392 170 400 210 410 240" fill="none" stroke="#22d3ee" strokeWidth="1.6" opacity=".7" />
        </g>
      )}
    </svg>
  );
}

/* Small diagrams in the corner of the figure: the full electrode layout for the scene. */
export function Inset({ scene, act }: { scene: SceneId; act: number[] }) {
  const g = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);
  if (scene === "head") {
    const P: [string, number, number][] = [["Fp1", 42, 18], ["Fp2", 58, 18], ["C3", 30, 50], ["C4", 70, 50], ["P3", 34, 70], ["P4", 66, 70], ["O1", 42, 86], ["O2", 58, 86]];
    return (
      <svg viewBox="0 0 100 104" className="bs-inset" aria-hidden="true">
        <circle cx="50" cy="52" r="42" fill="#0f172a" stroke="#334155" />
        <path d="M44 11 L50 3 L56 11" fill="none" stroke="#334155" />
        {P.map(([n, x, y], i) => <g key={n}><circle cx={x} cy={y} r={3 + 4 * g(act[i])} fill="#22d3ee" opacity={0.15 + 0.7 * g(act[i])} /><circle cx={x} cy={y} r="2.6" fill="#e5e7eb" /><text x={x} y={y + 8.5} textAnchor="middle" fontSize="5.5" fill="#94a3b8">{n}</text></g>)}
        <text x="50" y="101" textAnchor="middle" fontSize="5.5" fill="#64748b">top view, nose up</text>
      </svg>
    );
  }
  if (scene === "arm") {
    return (
      <svg viewBox="0 0 100 104" className="bs-inset" aria-hidden="true">
        <ellipse cx="50" cy="50" rx="30" ry="24" fill="#3f2a1d" stroke="#7c5a43" />
        <text x="50" y="47" textAnchor="middle" fontSize="6" fill="#d6b89f">forearm</text>
        <text x="50" y="55" textAnchor="middle" fontSize="5" fill="#a8896f">cross-section</text>
        {Array.from({ length: 8 }, (_, i) => {
          const a = -Math.PI / 2 + (i / 8) * Math.PI * 2, x = 50 + 38 * Math.cos(a), y = 50 + 31 * Math.sin(a);
          return <g key={i}><circle cx={x} cy={y} r={4 + 5 * g(act[i])} fill="#f59e0b" opacity={0.15 + 0.75 * g(act[i])} /><circle cx={x} cy={y} r="3.4" fill="#e5e7eb" stroke="#f59e0b" strokeWidth=".8" /><text x={x} y={y + 1.8} textAnchor="middle" fontSize="4.5" fill="#111">{i + 1}</text></g>;
        })}
        <text x="50" y="101" textAnchor="middle" fontSize="5.5" fill="#64748b">palm side ↑ · back of arm ↓</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 104" className="bs-inset" aria-hidden="true">
      <path d="M20 22 L80 22 L50 82 Z" fill="none" stroke="#334155" strokeWidth="1.2" />
      <line x1="20" y1="22" x2="80" y2="22" stroke="#ef4444" strokeWidth={1 + 2 * g(act[0])} />
      <line x1="20" y1="22" x2="50" y2="82" stroke="#ef4444" strokeWidth={1 + 3 * g(act[1])} />
      <line x1="80" y1="22" x2="50" y2="82" stroke="#ef4444" strokeWidth={1 + 1.4 * g(act[2])} />
      <text x="50" y="17" textAnchor="middle" fontSize="6" fill="#cbd5e1">Lead I</text>
      <text x="25" y="56" textAnchor="end" fontSize="6" fill="#cbd5e1">II</text>
      <text x="75" y="56" fontSize="6" fill="#cbd5e1">III</text>
      {[["RA", 20, 22, "#ef4444"], ["LA", 80, 22, "#f59e0b"], ["LL", 50, 82, "#22c55e"]].map(([n, x, y, c]) => <g key={n as string}><circle cx={x as number} cy={y as number} r="4" fill={c as string} /><text x={x as number} y={(y as number) + (n === "LL" ? 11 : -7)} textAnchor="middle" fontSize="6" fill="#e2e8f0">{n}</text></g>)}
      <text x="50" y="101" textAnchor="middle" fontSize="5.5" fill="#64748b">Einthoven triangle</text>
    </svg>
  );
}
