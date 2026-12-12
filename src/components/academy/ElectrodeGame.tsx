"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Eye, EyeOff, Lightbulb, SkipForward, Trophy } from "lucide-react";
import { POS1020, posOf, region } from "./data";
import { CH_COLORS } from "./charts";
import { Octa, type Mood } from "./Guide";

const STD = ["Fp1", "Fp2", "F7", "F3", "Fz", "F4", "F8", "T3", "C3", "Cz", "C4", "T4", "T5", "P3", "Pz", "P4", "T6", "O1", "O2"];
const CX = 270, CY = 290, R = 205;
const toSvg = (p: [number, number]) => [CX + p[0] * R, CY - p[1] * R] as const;
const EAR: Record<"REF" | "BIAS", [number, number]> = { REF: [CX - R - 30, CY + 18], BIAS: [CX + R + 30, CY + 18] };

type Piece = { id: string; label: string; target: string; color: string; pin: number; kind: "ch" | "ref" | "bias" };

export type GameResult = { mistakes: number; seconds: number; stars: number };

let audioCtx: AudioContext | null = null;
function blip(freq: number, ok = true) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = ok ? "sine" : "square"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(ok ? 0.12 : 0.05, audioCtx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (ok ? 0.35 : 0.2));
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.4);
  } catch {}
}

export default function ElectrodeGame({ names, preview, fs, onComplete, onSkip }: { names: string[]; preview: Float64Array[]; fs: number; onComplete: (r: GameResult) => void; onSkip: () => void }) {
  // channels that have a known scalp position (max 10) + REF + BIAS
  const pieces: Piece[] = useMemo(() => {
    const ch = names.map((n, i) => ({ n, i })).filter((x) => posOf(x.n)).slice(0, 10);
    const out: Piece[] = ch.map((x, k) => ({ id: `ch${x.i}`, label: `CH${x.i + 1}`, target: x.n, color: CH_COLORS[x.i % CH_COLORS.length], pin: k, kind: "ch" }));
    out.push({ id: "ref", label: "REF", target: "REF", color: "#e5e7eb", pin: out.length, kind: "ref" });
    out.push({ id: "bias", label: "BIAS", target: "BIAS", color: "#111827", pin: out.length, kind: "bias" });
    return out;
  }, [names]);
  const targets = useMemo(() => {
    const t: Record<string, readonly [number, number]> = {};
    for (const n of STD) t[n] = toSvg(POS1020[n]);
    for (const p of pieces) if (p.kind === "ch" && !t[p.target]) t[p.target] = toSvg(posOf(p.target)!);
    return t;
  }, [pieces]);

  const pinY = (k: number) => 92 + k * Math.min(34, 400 / pieces.length);
  const rest = (p: Piece) => [600, pinY(p.pin)] as const;
  const [placed, setPlaced] = useState<Record<string, boolean>>({});
  const [pos, setPos] = useState<Record<string, readonly [number, number]>>({});
  const [drag, setDrag] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [labels, setLabels] = useState(true);
  const [hint, setHint] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ text: string; mood: Mood }>({ text: "Drag each electrode from the IronBCI header to its spot on the head. Start with **CH1**.", mood: "happy" });
  const [shake, setShake] = useState<string | null>(null);
  const [start] = useState(() => Date.now());
  const [done, setDone] = useState<GameResult | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const justDragged = useRef(false);

  const next = pieces.find((p) => !placed[p.id]);
  const where = (p: Piece) => (placed[p.id] ? (p.kind === "ch" ? targets[p.target] : EAR[p.target as "REF" | "BIAS"]) : pos[p.id] ?? rest(p));

  function svgPoint(e: { clientX: number; clientY: number }) {
    const svg = svgRef.current!, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse()); return [p.x, p.y] as const;
  }
  function nearest(x: number, y: number) {
    let best: string | null = null, bd = 30;
    for (const [n, [tx, ty]] of Object.entries(targets)) { const d = Math.hypot(tx - x, ty - y); if (d < bd) { bd = d; best = n; } }
    for (const [n, [tx, ty]] of Object.entries(EAR)) { const d = Math.hypot(tx - x, ty - y); if (d < 38) { bd = d; best = n; } }
    return best;
  }
  function tryPlace(p: Piece, spot: string | null) {
    if (!spot) { setPos((s) => ({ ...s, [p.id]: rest(p) })); return; }
    if (spot === p.target) {
      const np = { ...placed, [p.id]: true };
      setPlaced(np); setHint(null); setSelected(null);
      blip(392 + p.pin * 55);
      const left = pieces.filter((q) => !np[q.id]);
      if (!left.length) {
        const seconds = Math.round((Date.now() - start) / 1000), stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
        setDone({ mistakes, seconds, stars }); setMsg({ text: "All connected! Every channel is alive. Look at those signals.", mood: "party" });
        setTimeout(() => blip(784), 150); setTimeout(() => blip(988), 320);
      } else {
        const nx = left[0];
        setMsg({ text: p.kind === "ch" ? `Yes! **${p.label} → ${p.target}** (${region(p.target)}). Its signal is live below. Next: **${nx.label}**.` : `${p.label} clipped on. Next: **${nx.label}**.`, mood: "wow" });
      }
    } else {
      setMistakes((m) => m + 1); blip(180, false); setShake(p.id); setTimeout(() => setShake(null), 450);
      setPos((s) => ({ ...s, [p.id]: rest(p) }));
      const want = p.kind === "ch" ? `${p.target} — ${region(p.target)}` : p.kind === "ref" ? "the LEFT earlobe" : "the RIGHT earlobe";
      setMsg({ text: `Not quite, that's **${spot === "REF" || spot === "BIAS" ? (spot === "REF" ? "the left ear" : "the right ear") : spot}**. ${p.label} goes on **${want}**.`, mood: "oops" });
    }
  }
  function onPointerDown(p: Piece, e: React.PointerEvent) {
    if (placed[p.id]) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDrag(p.id); setSelected(p.id);
  }
  function onPointerMove(e: React.PointerEvent) { if (!drag) return; const [x, y] = svgPoint(e); setPos((s) => ({ ...s, [drag]: [x, y] })); }
  function onPointerUp(e: React.PointerEvent) {
    if (!drag) return; const p = pieces.find((q) => q.id === drag)!; const [x, y] = svgPoint(e); setDrag(null);
    const r = rest(p);
    if (Math.hypot(x - r[0], y - r[1]) < 12) return; // simple click = select (tap-to-place)
    justDragged.current = true;
    tryPlace(p, nearest(x, y));
  }
  function onBoardClick(e: React.MouseEvent) {
    if (justDragged.current) { justDragged.current = false; return; }
    if (!selected || drag) return; const p = pieces.find((q) => q.id === selected); if (!p || placed[p.id]) return;
    const [x, y] = svgPoint(e); const spot = nearest(x, y); if (spot) tryPlace(p, spot);
  }
  function reset() { setPlaced({}); setPos({}); setMistakes(0); setDone(null); setHint(null); setMsg({ text: "Fresh start. Drag **CH1** to its spot.", mood: "happy" }); }

  // live signal strip for placed channels
  const strip = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let raf = 0; const t0 = performance.now();
    const draw = () => {
      const c = strip.current; if (!c) return;
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const ctx = c.getContext("2d")!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#0b1020"; ctx.fillRect(0, 0, w, h);
      const chs = pieces.filter((p) => p.kind === "ch"), lane = h / Math.max(1, chs.length), win = 4 * fs;
      const now = Math.floor(((performance.now() - t0) / 1000) * fs) % Math.max(1, preview[0]?.length - win || 1);
      chs.forEach((p, k) => {
        const idx = Number(p.id.slice(2)), y0 = lane * (k + 0.5), on = placed[p.id];
        ctx.fillStyle = on ? p.color : "#334155"; ctx.font = "600 10px system-ui"; ctx.fillText(`${p.label} ${p.target}`, 6, y0 - lane * 0.22);
        ctx.strokeStyle = on ? p.color : "#1e293b"; ctx.lineWidth = 1.2; ctx.beginPath();
        if (on && preview[idx]) {
          const s = preview[idx]; let sc = 0; for (let i = 0; i < win; i += 4) sc = Math.max(sc, Math.abs(s[now + i] || 0)); sc = sc || 1;
          for (let i = 0; i < win; i += 2) { const x = 70 + ((w - 76) * i) / win, y = y0 - ((s[now + i] || 0) / sc) * lane * 0.42; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        } else { ctx.moveTo(70, y0); ctx.lineTo(w - 6, y0); }
        ctx.stroke();
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [pieces, placed, preview, fs]);

  const nPlaced = Object.keys(placed).length;
  return (
    <div className="game">
      <div className="game-top">
        <div className="game-octa"><Octa mood={msg.mood} size={64} /></div>
        <p className="game-msg" aria-live="polite">{msg.text.split(/(\*\*[^*]+\*\*)/g).map((s, i) => (s.startsWith("**") ? <b key={i}>{s.slice(2, -2)}</b> : <span key={i}>{s}</span>))}</p>
        <div className="game-stats">
          <span><b>{nPlaced}</b>/{pieces.length} connected</span>
          <span><b>{mistakes}</b> mistakes</span>
        </div>
      </div>
      <div className="game-stage">
        <div className="game-scroll"><svg ref={svgRef} viewBox="0 0 720 560" className="game-svg" onPointerMove={onPointerMove} onPointerUp={onPointerUp} onClick={onBoardClick} role="application" aria-label="Electrode placement game">
          <defs>
            <radialGradient id="scalp" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#1e293b" /><stop offset="1" stopColor="#0f172a" /></radialGradient>
            <filter id="glow"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          {/* head */}
          <path d={`M${CX - 26} ${CY - R + 4} L${CX} ${CY - R - 30} L${CX + 26} ${CY - R + 4}`} fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <ellipse cx={CX - R - 10} cy={CY} rx="18" ry="46" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <ellipse cx={CX + R + 10} cy={CY} rx="18" ry="46" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <circle cx={CX} cy={CY} r={R} fill="url(#scalp)" stroke="#475569" strokeWidth="2.5" />
          <circle cx={CX} cy={CY} r={R * 0.8} fill="none" stroke="#334155" strokeDasharray="4 6" />
          <line x1={CX} y1={CY - R} x2={CX} y2={CY + R} stroke="#334155" strokeDasharray="4 6" />
          <line x1={CX - R} y1={CY} x2={CX + R} y2={CY} stroke="#334155" strokeDasharray="4 6" />
          <text x={CX} y={CY - R - 38} textAnchor="middle" fontSize="12" fill="#94a3b8">nose</text>
          <text x={CX - R - 10} y={CY + 72} textAnchor="middle" fontSize="11" fill="#94a3b8">left ear</text>
          <text x={CX + R + 10} y={CY + 72} textAnchor="middle" fontSize="11" fill="#94a3b8">right ear</text>
          {/* targets */}
          {Object.entries(targets).map(([n, [x, y]]) => {
            const isHint = hint === n, taken = pieces.some((p) => placed[p.id] && p.target === n);
            return (
              <g key={n}>
                <circle cx={x} cy={y} r={isHint ? 20 : 14} fill={taken ? "transparent" : "rgba(148,163,184,.08)"} stroke={isHint ? "#fbbf24" : "#64748b"} strokeWidth={isHint ? 3 : 1.5} strokeDasharray={taken ? "0" : "3 3"} className={isHint ? "pulse" : ""} />
                {(labels || isHint) && !taken && <text x={x} y={y + 30} textAnchor="middle" fontSize="11" fontWeight="600" fill={isHint ? "#fbbf24" : "#94a3b8"}>{n}</text>}
              </g>
            );
          })}
          {(["REF", "BIAS"] as const).map((k) => (
            <g key={k}>
              <rect x={EAR[k][0] - 16} y={EAR[k][1] - 14} width="32" height="28" rx="8" fill="rgba(148,163,184,.08)" stroke={hint === k ? "#fbbf24" : "#64748b"} strokeDasharray="3 3" strokeWidth={hint === k ? 3 : 1.5} />
              {(labels || hint === k) && <text x={EAR[k][0]} y={EAR[k][1] + 30} textAnchor="middle" fontSize="10" fill="#94a3b8">earlobe</text>}
            </g>
          ))}
          {/* IronBCI board + header */}
          <rect x="628" y="40" width="80" height={pinY(pieces.length - 1) - 40 + 40} rx="12" fill="#3b1e6b" stroke="#7c3aed" strokeWidth="2" />
          <text x="668" y="62" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f5f3ff">IronBCI</text>
          {pieces.map((p) => (
            <g key={p.id + "pin"}>
              <rect x="640" y={pinY(p.pin) - 7} width="14" height="14" rx="2" fill="#fbbf24" />
              <text x="662" y={pinY(p.pin) + 4} fontSize="11" fontWeight="700" fill="#f5f3ff">{p.label}</text>
            </g>
          ))}
          {/* cables */}
          {pieces.map((p) => {
            const [x, y] = where(p), sx = 640, sy = pinY(p.pin);
            return <path key={p.id + "c"} d={`M${sx} ${sy} C ${sx - 60} ${sy}, ${x + (sx - x) * 0.4} ${y - 40}, ${x} ${y}`} fill="none" stroke={p.kind === "bias" ? "#64748b" : p.color} strokeWidth={placed[p.id] ? 2.6 : 2} opacity={placed[p.id] ? 0.95 : 0.55} />;
          })}
          {/* electrode cups */}
          {pieces.map((p) => {
            const [x, y] = where(p), isSel = selected === p.id && !placed[p.id];
            return (
              <g key={p.id} transform={`translate(${x} ${y})`} className={`cup ${shake === p.id ? "shake" : ""} ${placed[p.id] ? "placed" : ""}`}
                onPointerDown={(e) => onPointerDown(p, e)} style={{ cursor: placed[p.id] ? "default" : "grab" }}
                tabIndex={placed[p.id] ? -1 : 0} role="button" aria-label={`${p.label}, goes to ${p.kind === "ch" ? p.target : p.kind === "ref" ? "left earlobe" : "right earlobe"}`}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(p.id); setMsg({ text: `${p.label} selected. Click its spot on the head.`, mood: "think" }); } }}>
                {!placed[p.id] && <rect x={drag === p.id ? -22 : -58} y="-20" width={drag === p.id ? 44 : 80} height="40" fill="transparent" />}
                {placed[p.id] && <circle r="18" fill={p.kind === "bias" ? "#94a3b8" : p.color} opacity=".25" filter="url(#glow)" />}
                {p.kind === "ch" ? (
                  <>
                    <circle r="13" fill={p.color} stroke={isSel ? "#fbbf24" : "#0f172a"} strokeWidth={isSel ? 4 : 2.5} />
                    <circle r="5" fill="#e2e8f0" />
                  </>
                ) : (
                  <rect x="-14" y="-11" width="28" height="22" rx="6" fill={p.kind === "ref" ? "#e5e7eb" : "#111827"} stroke={isSel ? "#fbbf24" : p.kind === "ref" ? "#0f172a" : "#94a3b8"} strokeWidth={isSel ? 4 : 2} />
                )}
                {!placed[p.id] && <text x={drag === p.id ? 0 : -20} y={drag === p.id ? -20 : 4} textAnchor={drag === p.id ? "middle" : "end"} fontSize="11" fontWeight="700" fill="#e2e8f0">{p.label}</text>}
                {placed[p.id] && p.kind === "ch" && <text y="30" textAnchor="middle" fontSize="11" fontWeight="700" fill={p.color}>{p.target}</text>}
              </g>
            );
          })}
        </svg></div>
        <aside className="game-side">
          <h4>Wiring plan</h4>
          <ul>
            {pieces.map((p) => (
              <li key={p.id} className={placed[p.id] ? "ok" : next?.id === p.id ? "next" : ""}>
                <i style={{ background: p.kind === "bias" ? "#111827" : p.color, border: p.kind === "ref" ? "1px solid #0f172a" : undefined }} />
                <b>{p.label}</b>
                <span>{p.kind === "ch" ? (labels ? p.target : region(p.target).split(",")[0]) : p.kind === "ref" ? "left earlobe" : "right earlobe"}</span>
              </li>
            ))}
          </ul>
          <div className="game-actions">
            <button type="button" onClick={() => setLabels(!labels)}>{labels ? <EyeOff size={14} /> : <Eye size={14} />} {labels ? "Expert mode" : "Show labels"}</button>
            <button type="button" onClick={() => { if (!next) return; setHint(next.target); setMistakes((m) => m + 0.5); setMsg({ text: `Look for the glowing ring: **${next.kind === "ch" ? next.target : next.kind === "ref" ? "left earlobe" : "right earlobe"}**.`, mood: "think" }); }} disabled={!next}><Lightbulb size={14} /> Hint</button>
            <button type="button" onClick={reset}><RotateCcw size={14} /> Reset</button>
          </div>
          <p className="game-tip">Tip: on a touch screen, tap an electrode, then tap its spot.</p>
        </aside>
      </div>
      <canvas ref={strip} className="game-strip" aria-label="Live signal of the connected channels" />
      <div className="game-foot">
        {done ? (
          <div className="game-win">
            <Trophy size={20} />
            <span className="stars">{"★".repeat(done.stars)}{"☆".repeat(3 - done.stars)}</span>
            <span>{done.seconds} s · {Math.floor(done.mistakes)} mistakes</span>
            <button type="button" className="btn-primary" onClick={() => onComplete(done)}>Start the recording →</button>
          </div>
        ) : (
          <button type="button" className="btn-ghost" onClick={onSkip}><SkipForward size={14} /> Skip the game</button>
        )}
      </div>
    </div>
  );
}
