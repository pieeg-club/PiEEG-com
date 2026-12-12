"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Check, Database, Upload, Zap, PlayCircle, Menu, BookOpen, RotateCcw, Cpu } from "lucide-react";
import { loadSample, type Dataset } from "./data";
import { applyFilter, NOTEBOOK_FILTER, type FilterSettings } from "./dsp";
import { LESSONS, TOTAL_XP_IDS, computeFacts, type Ctx } from "./lessons";
import UploadDialog from "./Upload";
import { LectureModal, LessonVideo } from "./Lecture";
import { LessonChat } from "./LessonChat";
import { GlossaryPanel, LessonIntro, Takeaways } from "./learn";
import { GuideInstant } from "./Guide";
import { activeTimer, setCourseScore, testPoints, timeBonus, useProfile } from "./profile";
import { RatingChip } from "./Rating";
import { Onboarding } from "./Onboarding";
import { deviceBySlug } from "./devices";
import { loadUpload, saveUpload } from "./uploadStore";
import { Octa } from "./Guide";
import "./academy.css";

const KEY = "pieeg-academy-sp-ch0";
const TKEY = "pieeg-academy-time:ch0";
const TOTAL = Object.values(TOTAL_XP_IDS).reduce((a, b) => a + b, 0);

function LessonBody({ def, ctx, xp }: { def: (typeof LESSONS)[number]; ctx: Ctx; xp: number }) {
  return <>{def.render(ctx, { xp, total: TOTAL })}</>;
}

export default function Chapter0App() {
  const [sample, setSample] = useState<Dataset | null>(null);
  const [upload, setUpload] = useState<Dataset | null>(null);
  const [useUpload, setUseUpload] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterSettings>(NOTEBOOK_FILTER);
  const [idx, setIdx] = useState(0);
  const [earned, setEarned] = useState<Record<string, number>>({});
  const earnedRef = useRef<Record<string, number>>({});
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [lecture, setLecture] = useState<number | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  const [missed, setMissed] = useState<Record<string, true>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const attemptsRef = useRef<Record<string, number>>({});
  const timeRef = useRef<{ time: Record<string, number>; done: Record<string, number> }>({ time: {}, done: {} });
  const [doneTimes, setDoneTimes] = useState<Record<string, number>>({});
  const profile = useProfile();
  const device = profile ? deviceBySlug(profile.hw) : null;
  const [askOwn, setAskOwn] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [resume, setResume] = useState(false);
  const [glossary, setGlossary] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  const restored = useRef(false);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => { loadSample().then(setSample).catch(() => setErr("The sample recording could not be loaded. Check your connection and reload.")); }, []);
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "{}");
      /* eslint-disable react-hooks/set-state-in-effect -- restoring saved progress after hydration */
      if (s.earned && typeof s.earned === "object") { setEarned(s.earned); earnedRef.current = s.earned; }
      if (Array.isArray(s.seen)) setSeen(new Set(s.seen));
      if (typeof s.idx === "number" && s.idx > 0 && s.idx < LESSONS.length) { setIdx(s.idx); setResume(true); }
      if (s.missed && typeof s.missed === "object") setMissed(s.missed);
      if (s.attempts && typeof s.attempts === "object") { setAttempts(s.attempts); attemptsRef.current = s.attempts; }
      const t = JSON.parse(localStorage.getItem(TKEY) || "{}");
      timeRef.current = { time: t.time ?? {}, done: t.done ?? {} }; setDoneTimes(timeRef.current.done);
      /* eslint-enable react-hooks/set-state-in-effect */
    } catch {}
    restored.current = true;
  }, []);
  useEffect(() => {
    if (!restored.current) return;
    try { localStorage.setItem(KEY, JSON.stringify({ earned, seen: [...seen], idx, missed, attempts })); } catch {}
  }, [earned, seen, idx, missed, attempts]);

  const ds = useUpload && upload ? upload : sample;
  const filt = useMemo(() => (ds ? ds.uv.map((c) => applyFilter(c, ds.fs, filter)) : []), [ds, filter]);
  const facts = useMemo(() => (ds && filt.length ? computeFacts(ds, filt) : null), [ds, filt]);
  const xp = Object.values(earned).reduce((a, b) => a + b, 0);
  const got = useMemo(() => new Set(Object.keys(earned)), [earned]);

  const award = useCallback((id: string, pts: number) => {
    if (earnedRef.current[id] !== undefined) return;
    const p = Math.min(pts, TOTAL_XP_IDS[id] ?? pts);
    earnedRef.current = { ...earnedRef.current, [id]: p };
    setEarned(earnedRef.current);
    const fails = attemptsRef.current[id] ?? 0;
    setToast(`+${testPoints(fails)} points${fails === 0 ? " · first try!" : ""}`);
    window.clearTimeout(toastTimer.current); toastTimer.current = window.setTimeout(() => setToast(null), 1800);
  }, []);
  /** a failed try at a test (lowers its bonus); markMissed also flags the topic for the final check */
  const fail = useCallback((id: string, n = 1) => {
    if (earnedRef.current[id] !== undefined) return;
    attemptsRef.current = { ...attemptsRef.current, [id]: (attemptsRef.current[id] ?? 0) + n };
    setAttempts(attemptsRef.current);
  }, []);
  const go = useCallback((i: number) => {
    setSeen((s) => new Set(s).add(LESSONS[idx].id));
    setIdx(Math.max(0, Math.min(LESSONS.length - 1, i)));
    setNavOpen(false); setResume(false);
    requestAnimationFrame(() => mainRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, [idx]);

  // active time on each lesson (only while the page is visible and the learner is doing something)
  const lessonId = LESSONS[idx].id;
  useEffect(() => {
    let n = 0;
    return activeTimer(() => {
      const t = timeRef.current; t.time[lessonId] = (t.time[lessonId] ?? 0) + 1;
      if (++n % 10 === 0) try { localStorage.setItem(TKEY, JSON.stringify(t)); } catch {}
    });
  }, [lessonId]);

  // when all of a lesson's tests are passed, remember how long it took (for the time bonus)
  useEffect(() => {
    if (!restored.current) return;
    const t = timeRef.current; let changed = false;
    for (const l of LESSONS) {
      const ids = l.ids.filter((id) => TOTAL_XP_IDS[id] !== undefined);
      if (!ids.length || t.done[l.id] !== undefined) continue;
      // the power-line challenge can't be passed on recordings without mains hum
      if (ids.every((id) => earned[id] !== undefined || (id === "mains" && facts && !facts.mains))) { t.done[l.id] = t.time[l.id] ?? 0; changed = true; }
    }
    if (changed) { try { localStorage.setItem(TKEY, JSON.stringify(t)); } catch {} setDoneTimes({ ...t.done }); }
  }, [earned, facts]);

  // chapter points for the rating: tests passed (with first-try bonus) + time bonus per finished lesson
  useEffect(() => {
    if (!restored.current) return;
    let points = 0, passed = 0, tests = 0;
    for (const id of Object.keys(TOTAL_XP_IDS)) { tests++; if (earned[id] !== undefined) { passed++; points += testPoints(attempts[id] ?? 0); } }
    for (const l of LESSONS) if (doneTimes[l.id] !== undefined) points += timeBonus(doneTimes[l.id], l.mins);
    setCourseScore("ch0", { points, passed, tests, time: Object.values(timeRef.current.time).reduce((a, b) => a + b, 0) });
  }, [earned, attempts, doneTimes]);

  // the learner's data choice: their own recordings (kept in this browser) or a sample
  useEffect(() => {
    if (!profile) return;
    // switched to learning on a sample: leave the uploaded recording
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follows a profile change made in another component
    if (profile.data !== "own") { setUseUpload(false); setAskOwn(false); return; }
    let live = true;
    loadUpload().then((d) => {
      if (!live) return;
      if (d) { setUpload(d); setUseUpload(true); } else setAskOwn(true);
    });
    return () => { live = false; };
  }, [profile]);

  // ← / → change lessons (not while typing, using a slider or a dialog)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [contenteditable], .modal, .game, canvas") || t.getAttribute("role") === "slider")) return;
      if (uploadOpen || lecture !== null || glossary || document.querySelector(".lv.big")) return;
      e.preventDefault(); go(idx + (e.key === "ArrowRight" ? 1 : -1));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go, idx, uploadOpen, lecture, glossary]);

  if (err) return <div className="acad"><p className="warn">{err}</p></div>;
  if (!ds || !facts) return (
    <div className="acad acad-loading"><Octa mood="think" size={110} /><p>Octa is fetching the recording…</p></div>
  );

  const ctx: Ctx = {
    ds, filt, facts, filter, setFilter, award, got, earned, openLecture: (t) => setLecture(t),
    missed, markMissed: (id) => { fail(id); setMissed((m) => (m[id] ? m : { ...m, [id]: true })); },
    attempts, fail, pointsOf: (id) => (earned[id] !== undefined ? testPoints(attempts[id] ?? 0) : undefined),
    setDataset: (d) => { if (d === "sample") setUseUpload(false); else { setUpload(d); setUseUpload(true); saveUpload(d); setAskOwn(false); } },
    openUpload: () => setUploadOpen(true), next: () => go(idx + 1),
  };
  const L = LESSONS[idx];
  // a lesson is done when all its XP is earned (lessons without XP: once visited)
  const need = (l: (typeof LESSONS)[number]) => l.ids.filter((id) => !(id === "mains" && !facts.mains));
  const state = (l: (typeof LESSONS)[number]) => {
    const ids = need(l), avail = ids.reduce((a, id) => a + (TOTAL_XP_IDS[id] ?? 0), 0), got = ids.reduce((a, id) => a + (earned[id] ?? 0), 0);
    const done = ids.length ? ids.every((id) => earned[id] !== undefined) : seen.has(l.id);
    return { avail, got, done, started: got > 0 || seen.has(l.id), n: ids.length, passed: ids.filter((id) => earned[id] !== undefined).length };
  };
  const doneCount = LESSONS.filter((l) => state(l).done).length;
  const totalTests = Object.keys(TOTAL_XP_IDS).length, passedTests = Object.keys(TOTAL_XP_IDS).filter((id) => earned[id] !== undefined).length;

  return (
    <div className="acad">
      <header className="acad-head">
        <div className="crumbs"><Link href="/academy">Academy</Link> <span>›</span> <Link href="/academy/signal-processing">Signal Processing</Link> <span>›</span> <b>Chapter 0</b></div>
        <div className="acad-title">
          <div>
            <h1>Chapter 0 · See your EEG</h1>
            <p>Interactive visualisation course, built on the PiEEG notebook and lecture</p>
          </div>
          <div className="acad-meta">
            <button type="button" className="data-chip" onClick={() => setUploadOpen(true)} title="Change the recording">
              {ds.source === "sample" ? <Database size={15} /> : <Upload size={15} />}
              <span><b>{ds.source === "sample" ? "PiEEG sample" : ds.name}</b><em>{ds.names.length} ch · {ds.fs} Hz · {facts.duration.toFixed(1)} s</em></span>
            </button>
            {ds.source === "upload" && <button type="button" className="btn-ghost" onClick={() => setUseUpload(false)}>Use sample</button>}
            {profile && (
              <button type="button" className="data-chip dev-chip" onClick={() => setEditProfile(true)} title="Choose another board or data">
                <Cpu size={15} /><span><b>{device ? device.name : "No board"}</b><em>Change board</em></span>
              </button>
            )}
            <button type="button" className="btn-ghost gl-btn" onClick={() => setGlossary(true)}><BookOpen size={15} /> Glossary</button>
            <div className="xp-meter" title="Tests passed in this chapter"><Zap size={16} /><b>{passedTests}</b><span>/ {totalTests} tests</span><i style={{ width: `${(100 * passedTests) / totalTests}%` }} /></div>
            <RatingChip />
          </div>
        </div>
        <div className="progress" title={`${doneCount} of ${LESSONS.length} lessons complete`}><i style={{ width: `${(100 * doneCount) / LESSONS.length}%` }} /></div>
      </header>

      <div className="acad-body">
        <nav className={`acad-nav ${navOpen ? "open" : ""}`} aria-label="Lessons">
          <button type="button" className="nav-toggle" onClick={() => setNavOpen(!navOpen)} aria-expanded={navOpen}><Menu size={16} /> Lesson {idx} of {LESSONS.length - 1}: {L.title}</button>
          <ol>
            {LESSONS.map((l, i) => {
              const st = state(l);
              return (
                <li key={l.id}>
                  <button type="button" className={`${i === idx ? "on" : ""} ${st.done ? "done" : st.started ? "started" : ""}`} onClick={() => go(i)} aria-current={i === idx ? "step" : undefined}
                    aria-label={`Lesson ${i}: ${l.title}${st.done ? ", complete" : ""}`}>
                    <span className="num">{st.done ? <Check size={13} /> : i}</span>
                    <span className="txt"><b>{l.title}</b><em>{st.n ? <>{st.passed}/{st.n} test{st.n > 1 ? "s" : ""} · </> : null}~{l.mins} min</em>{st.avail > 0 && <i className="nav-xp"><s style={{ width: `${(100 * st.got) / st.avail}%` }} /></i>}</span>
                    {l.lecture !== undefined && <PlayCircle size={14} className="has-video" aria-label="has a lecture part" />}
                  </button>
                </li>
              );
            })}
          </ol>
          <button type="button" className="nav-lecture" onClick={() => setLecture(0)}><PlayCircle size={16} /> Full lecture (9 min)</button>
          <p className="nav-keys">Tip: use the ← and → keys to move between lessons.</p>
          <button type="button" className={`nav-reset ${resetArmed ? "armed" : ""}`} onClick={() => {
            if (!resetArmed) { setResetArmed(true); window.setTimeout(() => setResetArmed(false), 4000); return; }
            earnedRef.current = {}; setEarned({}); setSeen(new Set()); setMissed({}); setResetArmed(false); go(0);
          }}><RotateCcw size={13} /> {resetArmed ? "Click again to erase your progress" : "Start the chapter over"}</button>
        </nav>

        <main className="acad-main" ref={mainRef}>
          {askOwn && (
            <div className="own-prompt">
              <span><b>Learn on your {device?.name ?? "own"} recording.</b> Drop a CSV or Excel export from your board: we preset {device?.fs ?? 250} Hz{device?.ads1299 ? " and the ADS1299 µV conversion" : ""}. Until then you&apos;re using the IronBCI sample.</span>
              <button type="button" className="btn-primary" onClick={() => setUploadOpen(true)}><Upload size={15} /> Upload my recording</button>
              <button type="button" className="btn-ghost" onClick={() => setEditProfile(true)}>Change board</button>
              <button type="button" className="resume-x" onClick={() => setAskOwn(false)} aria-label="Dismiss">×</button>
            </div>
          )}
          {resume && idx > 0 && (
            <div className="resume"><span>Welcome back! You stopped at <b>{L.title}</b>.</span>
              <button type="button" className="btn-ghost" onClick={() => go(0)}>Start from the beginning</button>
              <button type="button" className="resume-x" onClick={() => setResume(false)} aria-label="Dismiss">×</button>
            </div>
          )}
          <div className="lesson-head">
            <span className="lesson-num">Lesson {idx} / {LESSONS.length - 1}</span>
            <h2>{L.title}</h2>
            <p>{L.sub}</p>
          </div>
          <LessonIntro goals={L.goals} mins={L.mins} />
          <div className="lesson-video-inline"><LessonVideo key="inline" lessonId={L.id} onPlay={() => { try { window.speechSynthesis?.cancel(); } catch {} }} onExpand={(t) => setLecture(t)} /></div>
          <GuideInstant.Provider value={seen.has(L.id)}>
            <div className="lesson" key={L.id + ds.id}><LessonBody def={L} ctx={ctx} xp={xp} /></div>
          </GuideInstant.Provider>
          <Takeaways items={L.takeaways} mistake={L.mistake} deeper={L.deeper} />
          <div className="lesson-chat-inline"><LessonChat key="inline-chat" lessonId={L.id} lessonTitle={L.title} /></div>
          <div className="lesson-foot">
            <button type="button" className="btn-ghost" onClick={() => go(idx - 1)} disabled={idx === 0}><ChevronLeft size={16} /> {idx > 0 ? LESSONS[idx - 1].title : "Back"}</button>
            {idx < LESSONS.length - 1 && <button type="button" className="btn-primary" onClick={() => go(idx + 1)}>{LESSONS[idx + 1].title} <ChevronRight size={16} /></button>}
          </div>
        </main>
        <aside className="acad-aside" aria-label="Lecture video for this lesson">
          <LessonVideo key="aside" lessonId={L.id} onPlay={() => { try { window.speechSynthesis?.cancel(); } catch {} }} onExpand={(t) => setLecture(t)} />
          <LessonChat key="aside-chat" lessonId={L.id} lessonTitle={L.title} />
        </aside>
      </div>

      {toast && <div className="toast" role="status"><Zap size={16} /> {toast}</div>}
      {uploadOpen && <UploadDialog current={ds} preset={device ? { name: device.name, fs: device.fs, units: device.ads1299 ? "adc24" : undefined } : undefined} onClose={() => setUploadOpen(false)} onUse={(d) => { ctx.setDataset(d); setUploadOpen(false); }} />}
      {lecture !== null && <LectureModal t={lecture} onClose={() => setLecture(null)} />}
      {glossary && <GlossaryPanel onClose={() => setGlossary(false)} />}
      {editProfile && <Onboarding editing onDone={() => setEditProfile(false)} onClose={() => setEditProfile(false)} />}
    </div>
  );
}
