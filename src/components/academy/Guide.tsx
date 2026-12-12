"use client";

/** "Octa", the PiEEG Academy guide: an original octopus character with an EEG headband. */

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { richText } from "./learn";

/** true = show Octa's lines instantly (e.g. the learner has seen this lesson before). */
export const GuideInstant = createContext(false);
import { Volume2, VolumeX, ChevronRight, ChevronLeft } from "lucide-react";

export type Mood = "happy" | "talk" | "think" | "wow" | "oops" | "party";
export type Line = { text: string; mood?: Mood };

export function Octa({ mood = "happy", talking = false, size = 120, look = 0 }: { mood?: Mood; talking?: boolean; size?: number; look?: number }) {
  const party = mood === "party", oops = mood === "oops", think = mood === "think", wow = mood === "wow";
  const px = Math.max(-3, Math.min(3, look * 3)), py = think ? -3 : 0;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={`octa ${talking ? "octa-talk" : ""} ${party ? "octa-party" : ""}`} aria-hidden="true">
      <defs>
        <linearGradient id="octaBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
        <radialGradient id="octaShine" cx="0.35" cy="0.25" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* arms */}
      <g className="octa-arms" fill="none" stroke="url(#octaBody)" strokeWidth="13" strokeLinecap="round">
        <path className="arm a1" d="M62 120 C40 140 30 160 46 178" />
        <path className="arm a2" d="M78 128 C70 150 66 168 80 186" />
        <path className="arm a3" d="M100 130 C100 152 96 170 104 188" />
        <path className="arm a4" d="M122 128 C130 150 134 168 120 186" />
        <path className="arm a5" d="M138 120 C160 140 170 160 154 178" />
        <path className={`arm a6 ${party ? "up" : ""}`} d={party ? "M52 104 C28 92 22 70 34 52" : "M54 112 C30 112 18 126 22 146"} />
        <path className={`arm a7 ${party ? "up" : ""}`} d={party ? "M148 104 C172 92 178 70 166 52" : "M146 112 C170 112 182 126 178 146"} />
      </g>
      <g className="octa-suckers" fill="#f5d0fe" opacity=".85">
        <circle cx="44" cy="164" r="2.6" /><circle cx="76" cy="172" r="2.6" /><circle cx="101" cy="174" r="2.6" /><circle cx="124" cy="172" r="2.6" /><circle cx="156" cy="164" r="2.6" />
      </g>
      {/* head */}
      <path d="M100 18 C150 18 170 58 166 92 C162 122 136 134 100 134 C64 134 38 122 34 92 C30 58 50 18 100 18 Z" fill="url(#octaBody)" />
      <path d="M100 18 C150 18 170 58 166 92 C162 122 136 134 100 134 C64 134 38 122 34 92 C30 58 50 18 100 18 Z" fill="url(#octaShine)" />
      {/* EEG headband with three electrodes */}
      <path d="M40 66 C70 48 130 48 160 66" fill="none" stroke="#1e1b4b" strokeWidth="9" strokeLinecap="round" />
      {[[62, 56], [100, 48], [138, 56]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="7" fill="#fbbf24" stroke="#1e1b4b" strokeWidth="2.5" />
          <circle cx={x} cy={y} r="3" fill="#fff7d6" className={`octa-led l${i}`} />
        </g>
      ))}
      {/* eyes */}
      <g className="octa-eyes">
        {party ? (
          <g fill="none" stroke="#1e1b4b" strokeWidth="5" strokeLinecap="round">
            <path d="M64 90 Q76 78 88 90" /><path d="M112 90 Q124 78 136 90" />
          </g>
        ) : (
          <g className="octa-blink">
            <ellipse cx="76" cy="88" rx="15" ry={wow ? 18 : 16} fill="#fff" />
            <ellipse cx="124" cy="88" rx="15" ry={wow ? 18 : 16} fill="#fff" />
            <circle cx={78 + px} cy={90 + py} r={wow ? 6 : 8} fill="#1e1b4b" />
            <circle cx={126 + px} cy={90 + py} r={wow ? 6 : 8} fill="#1e1b4b" />
            <circle cx={81 + px} cy={86 + py} r="2.6" fill="#fff" />
            <circle cx={129 + px} cy={86 + py} r="2.6" fill="#fff" />
          </g>
        )}
      </g>
      {/* cheeks */}
      <ellipse cx="58" cy="108" rx="8" ry="5" fill="#f472b6" opacity=".55" />
      <ellipse cx="142" cy="108" rx="8" ry="5" fill="#f472b6" opacity=".55" />
      {/* mouth */}
      {talking ? (
        <ellipse className="octa-mouth" cx="100" cy="112" rx="9" ry="7" fill="#1e1b4b" />
      ) : oops ? (
        <path d="M88 116 Q100 106 112 116" fill="none" stroke="#1e1b4b" strokeWidth="4.5" strokeLinecap="round" />
      ) : wow ? (
        <circle cx="100" cy="113" r="6" fill="#1e1b4b" />
      ) : (
        <path d="M86 108 Q100 122 114 108" fill="none" stroke="#1e1b4b" strokeWidth="4.5" strokeLinecap="round" />
      )}
      {oops && <path d="M160 70 C166 80 168 86 162 90 C156 86 156 80 160 70 Z" fill="#7dd3fc" />}
      {think && (
        <g fill="#c4b5fd">
          <circle cx="170" cy="34" r="5" /><circle cx="182" cy="20" r="8" />
          <text x="182" y="25" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4c1d95">?</text>
        </g>
      )}
      {party && (
        <g className="octa-confetti">
          <rect x="20" y="20" width="6" height="10" fill="#f59e0b" transform="rotate(20 23 25)" />
          <rect x="172" y="28" width="6" height="10" fill="#22d3ee" transform="rotate(-20 175 33)" />
          <circle cx="40" cy="8" r="4" fill="#f472b6" /><circle cx="160" cy="8" r="4" fill="#a3e635" />
        </g>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ voice (browser speech) */
let voiceOn = false;
const listeners = new Set<(v: boolean) => void>();
export function useVoice(): [boolean, (v: boolean) => void] {
  const [v, setV] = useState(voiceOn);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved preference after hydration
    try { const s = localStorage.getItem("acad-voice"); if (s === "1") { voiceOn = true; setV(true); } } catch {}
    const f = (x: boolean) => setV(x); listeners.add(f); return () => { listeners.delete(f); };
  }, []);
  return [v, (x: boolean) => {
    voiceOn = x; listeners.forEach((f) => f(x));
    try { localStorage.setItem("acad-voice", x ? "1" : "0"); } catch {}
    if (!x && typeof window !== "undefined") window.speechSynthesis?.cancel();
  }];
}
function speak(text: string) {
  if (!voiceOn || typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\*\*/g, "").replace(/[`_]/g, ""));
  u.rate = 1.02; u.pitch = 1.15;
  const v = window.speechSynthesis.getVoices().find((x) => /en(-|_)(US|GB)/.test(x.lang) && /female|samantha|zira|google us/i.test(x.name))
    || window.speechSynthesis.getVoices().find((x) => x.lang.startsWith("en"));
  if (v) u.voice = v;
  window.speechSynthesis.speak(u);
}

/** While typing, close a half-typed **bold** or `code` so no raw markers show. */
function rich(text: string) {
  let t = text;
  if ((t.match(/\*\*/g) || []).length % 2) t = t.replace(/\*\*?$/, "") + ((t.match(/\*\*/g) || []).length % 2 ? "**" : "");
  if ((t.match(/`/g) || []).length % 2) t += "`";
  return richText(t.replace(/\*\*\*\*/g, ""));
}

/** Speech bubble with typewriter text and Next / Back. Calls onDone after the last line. */
export function GuideSays({ lines, onDone, doneLabel = "Let's go", size = 104, compact = false, sceneKey }: { lines: Line[]; onDone?: () => void; doneLabel?: string; size?: number; compact?: boolean; sceneKey?: string }) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const [voice, setVoice] = useVoice();
  const line = lines[Math.min(i, lines.length - 1)];
  const full = line?.text ?? "";
  const timer = useRef<number | null>(null);
  const [look, setLook] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const instant = useContext(GuideInstant);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- a new scene restarts the dialogue
  useEffect(() => { setI(0); }, [sceneKey]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restart the typewriter for a new line
    setShown(0);
    if (timer.current) window.clearInterval(timer.current);
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || instant) { setShown(full.length); return; }
    timer.current = window.setInterval(() => setShown((s) => { if (s >= full.length) { if (timer.current) window.clearInterval(timer.current); return s; } return s + 2; }), 18);
    speak(full);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [full, i, instant]);
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect(); if (!r) return;
      setLook(Math.max(-1, Math.min(1, (e.clientX - (r.left + 60)) / 400)));
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const typing = shown < full.length;
  const next = useCallback(() => {
    if (typing) { setShown(full.length); return; }
    if (i < lines.length - 1) setI(i + 1); else onDone?.();
  }, [typing, full.length, i, lines.length, onDone]);

  const visible = full.slice(0, shown);
  return (
    <div ref={ref} className={`guide ${compact ? "guide-compact" : ""}`}>
      <div className="guide-avatar"><Octa mood={typing ? "talk" : line?.mood ?? "happy"} talking={typing} size={size} look={look} /></div>
      <div className="guide-bubble" role="status" aria-live="polite">
        <div className="guide-name">Octa <span>· your lab guide</span>
          <button type="button" className="guide-voice" onClick={() => setVoice(!voice)} aria-pressed={voice} title={voice ? "Voice on" : "Voice off"}>
            {voice ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
        </div>
        <p className="guide-text">{rich(visible)}{typing && <span className="guide-caret" />}</p>
        <div className="guide-nav">
          <span className="guide-dots">{lines.map((_, k) => <i key={k} className={k === i ? "on" : k < i ? "past" : ""} />)}</span>
          {i > 0 && <button type="button" className="guide-btn ghost" onClick={() => setI(i - 1)} aria-label="Back"><ChevronLeft size={16} /></button>}
          {(onDone || i < lines.length - 1) && (
            <button type="button" className="guide-btn" onClick={next}>
              {typing ? "Skip" : i < lines.length - 1 ? "Next" : doneLabel} <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
