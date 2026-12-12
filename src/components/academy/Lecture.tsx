"use client";

import { useEffect, useRef, useState } from "react";
import { X, PlayCircle, Play, Pause, RotateCcw, Maximize2, Minimize2 } from "lucide-react";

export const LECTURE_SRC = "/academy/signal-processing/chapter-0-lecture.mp4";
export const LECTURE_POSTER = "/academy/signal-processing/chapter-0-lecture-poster.jpg";
export const CHAPTERS: { t: number; title: string }[] = [
  { t: 0, title: "Introduction and Python libraries" },
  { t: 45, title: "Load the dataset · 10-20 channels" },
  { t: 90, title: "Plot one channel with Matplotlib" },
  { t: 150, title: "Band-pass filter" },
  { t: 195, title: "Filter every channel" },
  { t: 210, title: "ADC counts → microvolts" },
  { t: 255, title: "EEG heatmap" },
  { t: 300, title: "3D graph" },
  { t: 360, title: "Correlation matrix" },
  { t: 420, title: "The MNE library" },
  { t: 495, title: "Topomaps: brain activity over the scalp" },
];
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export function LecturePlayer({ start = 0, autoPlay = false }: { start?: number; autoPlay?: boolean }) {
  const v = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(start);
  useEffect(() => {
    const el = v.current; if (!el) return;
    const go = () => { el.currentTime = start; if (autoPlay) el.play().catch(() => {}); };
    if (el.readyState >= 1) go(); else el.addEventListener("loadedmetadata", go, { once: true });
  }, [start, autoPlay]);
  const active = [...CHAPTERS].reverse().find((c) => now >= c.t - 0.5);
  return (
    <div className="lecture">
      <video ref={v} src={LECTURE_SRC} poster={LECTURE_POSTER} controls playsInline preload="metadata" onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)} />
      <ol className="lecture-ch">
        {CHAPTERS.map((c) => (
          <li key={c.t}>
            <button type="button" className={active?.t === c.t ? "on" : ""} onClick={() => { const el = v.current; if (el) { el.currentTime = c.t; el.play().catch(() => {}); } }}>
              <PlayCircle size={14} /><span>{c.title}</span><em>{mmss(c.t)}</em>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function LectureModal({ t, onClose }: { t: number; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Lecture video" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card wide">
        <button type="button" className="modal-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <h3>Lecture · Chapter 0, Visualisation</h3>
        <LecturePlayer start={t} autoPlay />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ per-lesson clip, beside the lesson */
export const LESSON_CLIPS: Record<string, { start: number; end: number; title: string; about: string }> = {
  brief: { start: 0, end: 45, title: "Welcome and Python libraries", about: "What Chapter 0 covers and the libraries we use: pandas, SciPy, Matplotlib and MNE." },
  wire: { start: 45, end: 90, title: "The dataset and the 10-20 channels", about: "Which electrode sits on which channel of this recording." },
  table: { start: 45, end: 90, title: "Loading the dataset", about: "Reading the Excel file with pandas: rows are samples, columns are channels." },
  units: { start: 210, end: 255, title: "ADC counts to microvolts", about: "Why the raw numbers are huge, and the formula that turns them into µV." },
  plot: { start: 90, end: 150, title: "Plotting one channel", about: "The first Matplotlib plot of a single EEG channel." },
  filter: { start: 150, end: 195, title: "Band-pass filter", about: "High-pass and low-pass Butterworth filters, step by step." },
  stack: { start: 195, end: 210, title: "Filtering every channel", about: "The same filter applied in a loop to all eight channels." },
  heat: { start: 255, end: 300, title: "EEG heatmap", about: "All channels as colours: spotting artifacts at a glance." },
  land: { start: 300, end: 360, title: "3D graph", about: "Time, channel and amplitude in one 3D picture." },
  corr: { start: 360, end: 420, title: "Correlation matrix", about: "Which channels move together, and why." },
  topo: { start: 420, end: 535, title: "MNE and topomaps", about: "Setting up the montage in MNE and drawing brain maps over time." },
  finish: { start: 0, end: 535, title: "The whole lecture", about: "Watch Chapter 0 from the start, or jump to any part." },
};

export function LessonVideo({ lessonId, onPlay, onExpand }: { lessonId: string; onPlay?: () => void; onExpand: (t: number) => void }) {
  const clip = LESSON_CLIPS[lessonId] ?? LESSON_CLIPS.finish;
  const v = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(clip.start);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [open, setOpen] = useState(true);
  const [big, setBig] = useState(false);
  const [prevId, setPrevId] = useState(lessonId);
  if (prevId !== lessonId) { setPrevId(lessonId); setEnded(false); setNow(clip.start); setPlaying(false); setBig(false); }

  // Esc makes the big player small again (it keeps playing)
  useEffect(() => {
    if (!big) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setBig(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [big]);

  // new lesson: stop, and cue this lesson's part of the lecture
  useEffect(() => {
    const el = v.current; if (!el) return;
    el.pause();
    const cue = () => { el.currentTime = clip.start; };
    if (el.readyState >= 1) cue(); else el.addEventListener("loadedmetadata", cue, { once: true });
  }, [clip.start, lessonId]);

  // "Watch this in the lecture" buttons play this clip here, in whichever card is on screen
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const go = () => {
      const el = v.current, card = box.current;
      if (!el || !card || card.offsetParent === null) return;
      setOpen(true); setEnded(false); setBig(true);
      card.classList.remove("flash"); void card.offsetWidth; card.classList.add("flash");
      el.currentTime = clip.start; el.play().catch(() => {});
    };
    window.addEventListener("acad-play-clip", go);
    return () => window.removeEventListener("acad-play-clip", go);
  }, [clip.start]);

  const len = clip.end - clip.start, pos = Math.max(0, Math.min(len, now - clip.start));
  const toggle = () => {
    const el = v.current; if (!el) return;
    if (el.paused) { if (ended || el.currentTime >= clip.end - 0.2 || el.currentTime < clip.start - 1) el.currentTime = clip.start; setEnded(false); setBig(true); el.play().catch(() => {}); }
    else el.pause();
  };
  return (
    <>
    {big && <div className="lv-backdrop" onClick={() => setBig(false)} aria-hidden="true" />}
    {big && <div className="lv-spacer" />}
    <div ref={box} className={`lv ${open ? "" : "closed"} ${big ? "big" : ""}`} role={big ? "dialog" : undefined} aria-label={big ? `Lecture: ${clip.title}` : undefined}>
      <div className="lv-head">
        <span className="lv-live"><i /> Ildar explains{big && <em> · {clip.title}</em>}</span>
        {big
          ? <button type="button" className="lv-fold" onClick={() => setBig(false)}><Minimize2 size={13} /> Make small</button>
          : <button type="button" className="lv-fold" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Hide" : "Show"}</button>}
      </div>
      <div className="lv-body">
        <div className="lv-video" onClick={toggle}>
          <video ref={v} src={LECTURE_SRC} poster={LECTURE_POSTER} playsInline preload="metadata"
            onTimeUpdate={(e) => { const t = e.currentTarget.currentTime; setNow(t); if (t >= clip.end && !e.currentTarget.paused) { e.currentTarget.pause(); setEnded(true); } }}
            onPlay={() => { setPlaying(true); onPlay?.(); }} onPause={() => setPlaying(false)} />
          {!playing && (
            <span className="lv-big" aria-hidden="true">{ended ? <RotateCcw size={22} /> : <Play size={24} />}</span>
          )}
          <span className="lv-len">{mmss(clip.start)}–{mmss(clip.end)}</span>
        </div>
        <div className="lv-bar" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(), el = v.current; if (!el) return; el.currentTime = clip.start + ((e.clientX - r.left) / r.width) * len; setEnded(false); }}>
          <i style={{ width: `${(100 * pos) / len}%` }} />
        </div>
        <div className="lv-ctrl">
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={15} /> : ended ? <RotateCcw size={15} /> : <Play size={15} />}</button>
          <span className="lv-time">{mmss(pos)} / {mmss(len)}</span>
          {!big && <button type="button" onClick={() => { setBig(true); if (v.current?.paused) toggle(); }} title="Watch big"><Maximize2 size={14} /> Big</button>}
          <button type="button" className="lv-exp" onClick={() => { v.current?.pause(); setBig(false); onExpand(Math.max(clip.start, now)); }} title="Open the full lecture with all chapters"><PlayCircle size={14} /> Full lecture</button>
        </div>
        <h5>{clip.title}</h5>
        <p>{clip.about}</p>
        {ended && <p className="lv-done">That&apos;s this step. Try it yourself in the lesson, or open the full lecture to keep watching.</p>}
      </div>
    </div>
    </>
  );
}
