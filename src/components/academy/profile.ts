"use client";

import { useEffect, useState } from "react";

/* The learner's Academy profile and rating.
   Saved in this browser; synced to /api/academy/rating so the learner gets a place
   in the shared rating and can restore everything on another device with a code. */

export type Profile = {
  nick: string;
  code: string;               // secret, 32 hex chars: only this browser (and its owner) knows it
  hasHw: boolean;
  hw: string | null;          // hardware slug
  data: "own" | "sample";     // learn on own recordings or on a sample
  created: number;
};

const PKEY = "pieeg-academy-profile";
const SCORE_PREFIX = "pieeg-academy-score:";
const EVT = "acad-profile";

const read = <T,>(k: string): T | null => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : null; } catch { return null; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function loadProfile(): Profile | null {
  const p = read<Profile>(PKEY);
  return p && typeof p.nick === "string" && /^[a-f0-9]{32}$/.test(p.code ?? "") ? p : null;
}
const PREF = "pieeg-academy-pref"; // the learner's choices, synced with the progress so a restore brings them back
export function saveProfile(p: Profile) { write(PKEY, p); write(PREF, { hasHw: p.hasHw, data: p.data }); window.dispatchEvent(new Event(EVT)); scheduleSync(0); }
export function newCode() { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join(""); }
export const formatCode = (c: string) => c.match(/.{1,4}/g)?.join("-") ?? c;
export const parseCode = (s: string) => s.toLowerCase().replace(/[^a-f0-9]/g, "");

/** null while loading on the client, then the profile (or false if there is none). */
export function useProfile(): Profile | null | false {
  const [p, setP] = useState<Profile | null | false>(null);
  useEffect(() => {
    const f = () => setP(loadProfile() ?? false);
    f(); window.addEventListener(EVT, f); window.addEventListener("storage", f);
    return () => { window.removeEventListener(EVT, f); window.removeEventListener("storage", f); };
  }, []);
  return p;
}

/* ------------------------------------------------------------ points */
/** Points for one test: 100 for passing, +50 on the first try, +25 on the second. */
export const PTS = { pass: 100, first: 50, second: 25, fast: 30, steady: 15 };
export function testPoints(fails: number) { return PTS.pass + (fails <= 0 ? PTS.first : fails === 1 ? PTS.second : 0); }
/** Bonus for finishing a lesson's tests in good time (active time, not idle time). */
export function timeBonus(seconds: number, mins: number) {
  const est = mins * 60;
  return seconds <= est * 1.5 ? PTS.fast : seconds <= est * 3 ? PTS.steady : 0;
}

export type CourseScore = { points: number; passed: number; tests: number; time: number };
export function setCourseScore(course: string, s: CourseScore) {
  const prev = read<CourseScore>(SCORE_PREFIX + course);
  if (prev && prev.points === s.points && prev.passed === s.passed) return;
  write(SCORE_PREFIX + course, s); window.dispatchEvent(new Event(EVT)); scheduleSync();
}
export function totalPoints() {
  let t = 0;
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(SCORE_PREFIX)) t += read<CourseScore>(k)?.points ?? 0; } } catch {}
  return t;
}

/** Everything the Academy keeps in this browser except the secret profile, for restoring elsewhere. */
function snapshot(): string {
  const out: Record<string, unknown> = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith("pieeg-academy-") && k !== PKEY) out[k] = read(k); } } catch {}
  return JSON.stringify(out);
}
function applySnapshot(json: string | null) {
  if (!json) return;
  try { const o = JSON.parse(json) as Record<string, unknown>; for (const [k, v] of Object.entries(o)) if (k.startsWith("pieeg-academy-") && k !== PKEY) write(k, v); } catch {}
}

/** Counts seconds while the page is visible and the learner has done something in the last minute. */
export function activeTimer(onSecond: () => void) {
  let last = Date.now();
  const poke = () => { last = Date.now(); };
  const evs = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
  evs.forEach((e) => window.addEventListener(e, poke, { passive: true }));
  const id = window.setInterval(() => { if (document.visibilityState === "visible" && Date.now() - last < 60000) onSecond(); }, 1000);
  return () => { window.clearInterval(id); evs.forEach((e) => window.removeEventListener(e, poke)); };
}

/* ------------------------------------------------------------ server */
const API = "/api/academy/rating";
export type Rating = { status: "loading" | "online" | "offline" | "conflict" | "error"; rank?: number; total?: number; message?: string };
let rating: Rating = { status: "loading" };
const REVT = "acad-rating";
const setRating = (r: Rating) => { rating = r; window.dispatchEvent(new Event(REVT)); };

export function useRating(): Rating & { points: number } {
  const [, force] = useState(0);
  const [points, setPoints] = useState(0);
  useEffect(() => {
    const f = () => { force((n) => n + 1); setPoints(totalPoints()); };
    f(); window.addEventListener(REVT, f); window.addEventListener(EVT, f);
    if (rating.status === "loading") scheduleSync(0);
    return () => { window.removeEventListener(REVT, f); window.removeEventListener(EVT, f); };
  }, []);
  return { ...rating, points };
}

let timer: number | undefined;
export function scheduleSync(delay = 2000) {
  if (typeof window === "undefined") return;
  window.clearTimeout(timer);
  timer = window.setTimeout(syncNow, delay);
}
export async function syncNow() {
  const p = loadProfile();
  if (!p) return;
  try {
    const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sync", code: p.code, nick: p.nick, points: totalPoints(), hw: p.hw, progress: snapshot() }) });
    const d = (await r.json().catch(() => ({}))) as { rank?: number; total?: number; error?: string; offline?: boolean };
    if (r.status === 503 || d.offline) return setRating({ status: "offline" });
    if (r.status === 409) return setRating({ status: "conflict", message: d.error });
    if (r.status === 429) { scheduleSync(2500); return; }
    if (!r.ok) return setRating({ status: "error", message: d.error });
    setRating({ status: "online", rank: d.rank, total: d.total });
  } catch { setRating({ status: "offline" }); }
}

export async function checkNick(nick: string): Promise<{ available: boolean; reason?: string } | { offline: true }> {
  try {
    const r = await fetch(`${API}?check=${encodeURIComponent(nick)}`, { cache: "no-store" });
    if (r.status === 503) return { offline: true };
    return (await r.json()) as { available: boolean; reason?: string };
  } catch { return { offline: true }; }
}

export type Board = { top: { nick: string; points: number; hw: string | null }[]; me: { nick: string; points: number; rank: number } | null; total: number };
export async function fetchBoard(nick?: string): Promise<Board | null> {
  try {
    const r = await fetch(`${API}${nick ? `?nick=${encodeURIComponent(nick)}` : ""}`, { cache: "no-store" });
    if (!r.ok) return null;
    return (await r.json()) as Board;
  } catch { return null; }
}

/** Bring a player back on this device: profile, progress and points. */
export async function restoreFromCode(input: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const code = parseCode(input);
  if (code.length !== 32) return { ok: false, error: "A restore code has 32 letters and numbers (dashes are optional)." };
  try {
    const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "restore", code }) });
    const d = (await r.json().catch(() => ({}))) as { nick?: string; hw?: string | null; progress?: string | null; error?: string };
    if (r.status === 503) return { ok: false, error: "The rating isn't connected on this server, so codes can't be restored here." };
    if (!r.ok || !d.nick) return { ok: false, error: d.error || "No player found for this code." };
    applySnapshot(d.progress ?? null);
    const pref = read<{ hasHw?: boolean; data?: Profile["data"] }>(PREF);
    saveProfile({ nick: d.nick, code, hasHw: pref?.hasHw ?? !!d.hw, hw: d.hw ?? null, data: pref?.data === "own" ? "own" : "sample", created: Date.now() });
    return { ok: true };
  } catch { return { ok: false, error: "Couldn't reach the server. Check your connection." }; }
}
