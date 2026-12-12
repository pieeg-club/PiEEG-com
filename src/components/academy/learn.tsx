"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { Award, BookOpen, Check, Clock, Lightbulb, RotateCcw, Search, Target, TriangleAlert, X, ArrowRight } from "lucide-react";

/* Shared learning tools for the Academy: glossary, lesson goals and takeaways,
   stable answer shuffling and the end-of-lesson final check. */

/* ------------------------------------------------------------ stable shuffle */
function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/** The same order for the same id on every render, server or browser. */
export function shuffled(id: string, n: number): number[] {
  let a = hash(id) || 1;
  const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const o = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}

/* ------------------------------------------------------------ glossary */
export const GLOSSARY: Record<string, string> = {
  "10-20 system": "The standard way to name and place EEG electrodes. Letters give the region (Fp, F, C, T, P, O); odd numbers are on the left, even on the right, z on the midline.",
  "ADC": "Analog-to-digital converter: the chip that measures the tiny voltages and turns them into numbers (counts). EEG boards use 24-bit ADCs.",
  "ADC counts": "The raw numbers from the ADC: which of its 16,777,215 steps it measured. Multiply by a scale factor to get microvolts.",
  "alpha": "A brain rhythm around 8–12 Hz, strongest at the back of the head (O1, O2) when the eyes are closed and the person is relaxed.",
  "artifact": "Anything in the recording that doesn't come from the brain: blinks, eye movements, muscles, a moving cable, mains hum.",
  "band-pass filter": "A filter that keeps one range of frequencies (for example 1–25 Hz) and removes what is slower and faster.",
  "beta": "A faster brain rhythm, about 13–30 Hz, linked to concentration and movement, often strongest over the front and centre of the head.",
  "BIAS": "Also called driven right leg. An electrode that actively cancels the noise reaching all electrodes at once, such as mains hum.",
  "Butterworth": "A classic filter design with a flat pass band. The notebook uses Butterworth high-pass and low-pass filters from SciPy.",
  "correlation": "A number from −1 to +1 showing how similar two signals are: +1 move together, 0 unrelated, −1 mirror images.",
  "DC offset": "A large constant voltage added to a channel by the electrode–skin contact. It is not brain activity; a high-pass filter removes it.",
  "delta": "The slowest brain rhythm, about 1–4 Hz, typical of deep sleep.",
  "drift": "A slow wandering of a channel's baseline, caused by sweat, movement or drying gel. A high-pass filter removes it.",
  "ECG": "Electrocardiogram: the electrical signal of the heart, about 1 mV, recorded from the chest or limbs.",
  "EEG": "Electroencephalogram: the electrical activity of the brain recorded on the scalp, only a few to about 100 microvolts.",
  "EMG": "Electromyogram: the electrical signal of muscles. Noise-like and fast; its strength follows the effort.",
  "filter order": "How steep a filter's edge is. Higher order = sharper cut, but more ringing and delay.",
  "filtfilt": "Running a filter forward and then backward so the result has no time shift (zero phase). Only possible on recorded data.",
  "heatmap": "A picture where colour shows the value: here, channels down, time across, amplitude as colour.",
  "high-pass": "A filter that removes slow changes (below the cut-off) and keeps faster ones. Removes drift and DC offset.",
  "low-pass": "A filter that removes fast changes (above the cut-off). Removes muscle noise and mains hum.",
  "mains hum": "Interference from the electricity grid at 50 Hz (Europe, Asia) or 60 Hz (Americas). Shows as a thin, tall peak in the spectrum.",
  "microvolt": "One millionth of a volt (µV). EEG is measured in microvolts.",
  "mu": "A rhythm around 8–13 Hz over the motor cortex (C3, C4). It drops when you move or imagine moving the opposite hand.",
  "notch filter": "A very narrow filter that removes a single frequency, usually the 50 or 60 Hz mains hum.",
  "R-peak": "The tall, sharp spike of each heartbeat in the ECG. The time between R-peaks gives the heart rate.",
  "REF": "The reference electrode. Every EEG channel is the voltage between its electrode and REF.",
  "sampling rate": "How many times per second each channel is measured, in hertz (Hz). 250 Hz = 250 samples per second.",
  "spectrum": "How much of each frequency a signal contains. Peaks show rhythms (alpha) or interference (mains hum).",
  "theta": "A brain rhythm around 4–8 Hz, seen in drowsiness and some memory tasks.",
  "topomap": "A map of the head seen from above, coloured by each electrode's value, with the gaps between electrodes filled in.",
  "volume conduction": "Electrical activity spreading through the brain, skull and scalp, so neighbouring electrodes pick up similar signals.",
  "zero phase": "Filtering without shifting the signal in time. Done with filtfilt.",
};
const ALIASES: Record<string, string> = {
  "10-20": "10-20 system", "international 10-20 system": "10-20 system", "adc": "ADC", "counts": "ADC counts", "artifacts": "artifact",
  "band-pass": "band-pass filter", "bandpass": "band-pass filter", "dc": "DC offset", "offset": "DC offset", "mains": "mains hum", "power-line hum": "mains hum",
  "power line": "mains hum", "microvolts": "microvolt", "µv": "microvolt", "r-peaks": "R-peak", "notch": "notch filter", "rhythms": "spectrum",
  "high-pass at 1 hz": "high-pass", "low-pass at 25 hz": "low-pass", "correlation matrix": "correlation", "ref": "REF", "bias": "BIAS",
  "topomaps": "topomap", "electrode dc offset": "DC offset", "emg": "EMG", "eeg": "EEG", "ecg": "ECG", "sampling rate": "sampling rate",
};
const LOWER = Object.fromEntries(Object.keys(GLOSSARY).map((k) => [k.toLowerCase(), k]));
export function glossaryKey(text: string): string | null {
  const t = text.trim().toLowerCase().replace(/[.,:;!?]$/, "");
  return LOWER[t] ?? (ALIASES[t] ? ALIASES[t] : null);
}

/** A word with a definition on hover, focus or tap. */
export function Term({ k, children }: { k: string; children: React.ReactNode }) {
  return <span className="term" tabIndex={0} data-def={GLOSSARY[k]} aria-label={`${typeof children === "string" ? children : k}: ${GLOSSARY[k]}`}>{children}</span>;
}

/** **bold** and `code` in short texts; bold words from the glossary get a definition. */
export function richText(text: string, terms = true) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) { const inner = p.slice(2, -2), k = terms ? glossaryKey(inner) : null; return k ? <b key={i}><Term k={k}>{inner}</Term></b> : <b key={i}>{inner}</b>; }
    if (p.startsWith("`") && p.endsWith("`")) return <code key={i}>{p.slice(1, -1)}</code>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export function GlossaryPanel({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const list = Object.entries(GLOSSARY).filter(([k, v]) => (k + " " + v).toLowerCase().includes(q.toLowerCase())).sort(([a], [b]) => a.localeCompare(b));
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Glossary" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card gl">
        <button type="button" className="modal-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <h3><BookOpen size={18} style={{ display: "inline", verticalAlign: -3 }} /> Glossary</h3>
        <label className="gl-search"><Search size={15} /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a word…" /></label>
        <dl className="gl-list">
          {list.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          {!list.length && <p className="muted">No match. Try a shorter word.</p>}
        </dl>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ lesson frame */
export function LessonIntro({ goals, mins }: { goals: string[]; mins: number }) {
  if (!goals.length) return null;
  return (
    <div className="li">
      <span className="li-k"><Target size={14} /> You&apos;ll learn</span>
      <ul>{goals.map((g) => <li key={g}>{g}</li>)}</ul>
      <span className="li-t"><Clock size={13} /> ~{mins} min</span>
    </div>
  );
}

export function Takeaways({ items, mistake, deeper }: { items: string[]; mistake?: string; deeper?: string }) {
  if (!items.length && !mistake) return null;
  return (
    <section className="tk" aria-label="Key takeaways">
      {items.length > 0 && <><h4><Lightbulb size={16} /> Key takeaways</h4><ul>{items.map((t) => <li key={t}>{richText(t)}</li>)}</ul></>}
      {mistake && <p className="tk-mistake"><TriangleAlert size={15} /> <b>Common mistake:</b> {richText(mistake)}</p>}
      {deeper && <p className="tk-deeper"><BookOpen size={15} /> <b>Go deeper:</b> {richText(deeper)}</p>}
    </section>
  );
}

/* ------------------------------------------------------------ final check */
export type CheckQ = { q: string; o: string[]; c: number; e: string; tag?: string };

/** One attempt per question (it's a check, not practice); mistakes are reviewed at the end. */
export function FinalCheck({ id, questions, isDone, onAnswer, badge, next, reward }: {
  id: string; questions: CheckQ[]; isDone: (i: number) => boolean; onAnswer: (i: number, correct: boolean) => void;
  badge: string; next?: { href: string; label: string }; reward?: (i: number) => number;
}) {
  const [i, setI] = useState(0), [pick, setPick] = useState<number | null>(null), [answers, setAnswers] = useState<number[]>([]), [end, setEnd] = useState(false);
  const order = useMemo(() => questions.map((q) => shuffled(`${id}:${q.q}`, q.o.length)), [id, questions]);
  const score = answers.filter((a, k) => a === questions[k].c).length;
  if (end) {
    const stars = score >= questions.length - 1 ? 3 : score >= Math.ceil(questions.length * 0.6) ? 2 : 1;
    const missed = questions.map((q, k) => ({ q, a: answers[k] })).filter((x) => x.a !== x.q.c);
    return (
      <div className="fc-end">
        <div className="fc-top">
          <div className="badge"><Award size={42} /><b>{score >= Math.ceil(questions.length * 0.6) ? badge : "Almost there"}</b><span>{score} / {questions.length} correct</span><em>{"★".repeat(stars)}{"☆".repeat(3 - stars)}</em></div>
          <div className="fc-next">
            <p>{score === questions.length ? "Perfect score. You've got this chapter." : missed.length <= 2 ? "Great work! Have a look at the review below, then move on." : "Good start. Read the review below, revisit those lessons and try again."}</p>
            <div className="row-gap">
              <button type="button" className="btn-ghost" onClick={() => { setI(0); setPick(null); setAnswers([]); setEnd(false); }}><RotateCcw size={14} /> Try again</button>
              {next && <Link className="btn-primary" href={next.href}>{next.label} <ArrowRight size={15} /></Link>}
            </div>
          </div>
        </div>
        {missed.length > 0 && (
          <div className="fc-review">
            <h5>Review what you missed</h5>
            {missed.map(({ q, a }) => (
              <div key={q.q} className="fc-item">
                <p className="fc-q">{q.q}</p>
                <p className="fc-a"><span className="bad">Your answer: {q.o[a]}</span><span className="good"><Check size={13} /> {q.o[q.c]}</span></p>
                <p className="fc-e">{q.e}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  const q = questions[i];
  return (
    <div className="fc">
      <div className="fc-bar"><span>Question {i + 1} of {questions.length}</span><i><b style={{ width: `${(i / questions.length) * 100}%` }} /></i><span className="xp">{isDone(i) ? <Check size={13} /> : null} +{reward ? reward(i) : 150} pts</span></div>
      <h4>{q.q}</h4>
      <div className="quiz-opts">
        {order[i].map((j) => (
          <button key={j} type="button" disabled={pick !== null} className={`quiz-opt ${pick !== null && j === q.c ? "right" : ""} ${pick === j && j !== q.c ? "wrong" : ""}`}
            onClick={() => { setPick(j); setAnswers((a) => { const n = [...a]; n[i] = j; return n; }); onAnswer(i, j === q.c); }}>{q.o[j]}</button>
        ))}
      </div>
      {pick !== null && (
        <>
          <p className={`quiz-explain ${pick === q.c ? "good" : "bad"}`}>{pick === q.c ? "Correct! " : "Not quite. "}{q.e}</p>
          <div className="row-gap"><button type="button" className="btn-primary" onClick={() => { if (i + 1 >= questions.length) setEnd(true); else { setI(i + 1); setPick(null); } }}>{i + 1 >= questions.length ? "See my result" : "Next question"} <ArrowRight size={15} /></button></div>
        </>
      )}
    </div>
  );
}
