"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import { Bot, Send, Loader2, RotateCcw, ExternalLink } from "lucide-react";

/* "Ask about this lesson": quick questions with answers written for each lesson
   (instant, work offline), plus free questions sent to PiEEG Buddy (/api/chat)
   with the lesson's name, so the answer fits what the learner is looking at. */

type Source = { title: string; url: string };
type Msg = { id: string; role: "user" | "bot" | "note"; text: string; sources?: Source[]; error?: boolean; local?: boolean };

export const LESSON_TOPIC: Record<string, string> = {
  brief: "an introduction to EEG signal processing", wire: "placing EEG electrodes with the 10-20 system, REF and BIAS",
  table: "loading an EEG file with pandas: samples, channels, sampling rate", units: "converting 24-bit ADC counts to microvolts",
  plot: "plotting one EEG channel, drift and artifacts", filter: "band-pass filtering EEG with Butterworth filters",
  stack: "reading all EEG channels stacked, muscle artifacts", heat: "EEG heatmaps", land: "a 3D landscape plot of EEG",
  corr: "the correlation matrix between EEG channels", topo: "EEG topomaps with MNE", finish: "a summary of EEG visualisation",
};

const FAQ: Record<string, { q: string; a: string }[]> = {
  brief: [
    { q: "What will I learn here?", a: "How to go from a raw EEG file to brain maps: read the data, convert ADC counts to **microvolts**, filter it, then look at it as plots, a heatmap, a 3D landscape, a correlation matrix and topomaps. Every step has the Python to run." },
    { q: "Can I use my own recording?", a: "Yes. Choose **Your own recording** and drop a CSV, TXT or Excel file with one column per channel. It never leaves your browser. Set the sampling rate and units, and give the channels 10-20 names (Fz, C3, O1…) to unlock the game and the brain maps." },
  ],
  wire: [
    { q: "What do REF and BIAS do?", a: "**REF** is the reference: every channel is measured as the voltage between its electrode and REF. **BIAS** (driven right leg) actively cancels noise that reaches all electrodes at once, such as mains hum. On IronBCI both go on the earlobes." },
    { q: "Why are odd numbers on the left?", a: "It's the 10-20 convention: **odd numbers = left** side of the head, **even = right**, and **z** (zero) = the midline. The letters give the region: Fp pre-frontal, F frontal, C central, T temporal, P parietal, O occipital." },
  ],
  table: [
    { q: "What is the sampling rate?", a: "How many times per second the board measures each channel. At **250 Hz** there are 250 rows per second, so row 250 is exactly 1 s after row 0. Duration = samples ÷ sampling rate." },
    { q: "Why does the notebook transpose the table?", a: "pandas reads one **column** per channel. After `.transpose()` there is one **row** per channel, so `dataset_y.iloc[0]` is the whole first channel." },
  ],
  units: [
    { q: "Why are the values in the thousands?", a: "They are **ADC counts**: steps of the 24-bit converter, not volts. Multiply by 4.5 / 16,777,215 × 1,000,000 to get µV. Even in µV the channels sit at thousands because of the **DC offset** from the electrodes; the high-pass filter removes it." },
    { q: "How small is one ADC step?", a: "About **0.27 µV**. A 100 µV brain wave is only about 370 steps tall, which is why EEG needs a 24-bit converter." },
  ],
  plot: [
    { q: "What are the big spikes?", a: "Usually **artifacts**, not brain: eye blinks (strongest at Fp1/Fp2), jaw clenching or chewing (T3/T4), or a moving cable. Brain rhythms are smaller, smoother waves of 10–100 µV." },
    { q: "What is drift?", a: "A slow wandering of the baseline, caused by the electrode–skin contact changing (sweat, movement, gel drying). It sits below 1 Hz, so a **high-pass filter** removes it." },
  ],
  filter: [
    { q: "Why 1 Hz and 25 Hz?", a: "The **1 Hz high-pass** removes drift and the DC offset. The **25 Hz low-pass** removes muscle noise and the 50/60 Hz mains hum, while keeping the delta-to-beta rhythms most EEG work uses." },
    { q: "What is zero-phase filtering?", a: "`filtfilt` runs the filter **forward and then backward**, so peaks don't move in time. A causal filter like `lfilter` (used for the notebook's low-pass) delays the signal a little, as a real-time device would." },
    { q: "What does the filter order change?", a: "A higher order gives a **steeper edge** between pass and stop, but more ringing and delay. Orders 2–5 are typical for EEG." },
  ],
  stack: [
    { q: "Why are T3 and T4 so noisy?", a: "They sit over the **temporalis**, the jaw muscles. Chewing or clenching creates EMG, which is much larger and faster than EEG. That's the volunteer's chewing in this recording." },
    { q: "How do clinicians read EEG?", a: "Exactly like this: channels stacked in lanes, about 10 s per page, looking for rhythms, asymmetries between left and right, and artifacts that appear on many lanes at once." },
  ],
  heat: [
    { q: "What do vertical stripes mean?", a: "Something happened on **many channels at the same moment**: a blink, a jaw clench or a movement. Brain activity rarely hits every channel at once." },
    { q: "Why clip the colours at a percentile?", a: "So one huge artifact doesn't stretch the colour scale and turn everything else into the same colour. Clipping at the 99th percentile keeps the normal activity visible." },
  ],
  land: [
    { q: "What does each axis mean?", a: "**Time** runs along one side, **channels** across the other, and **height** (and colour) is the amplitude in µV. Big artifacts stand up as mountains across several channels." },
    { q: "Is 3D better than the stacked plot?", a: "It's great for a quick overview and for spotting where events spread. For reading exact values, the stacked plot or heatmap is clearer." },
  ],
  corr: [
    { q: "Why do neighbouring channels correlate?", a: "Brain signals spread through the skull and scalp (**volume conduction**), so nearby electrodes see similar activity. A shared reference electrode adds common signal to every channel too." },
    { q: "What does a negative correlation mean?", a: "The two channels move in **opposite** directions: when one goes up, the other goes down. It can come from a source sitting between them, or from the reference." },
  ],
  topo: [
    { q: "How is a topomap drawn?", a: "Each channel's value is placed at its electrode position on a top view of the head, and the gaps are **interpolated**. MNE's `plot_topomap` does it for you." },
    { q: "Why does channel order matter?", a: "MNE trusts the order of `ch_names`. If it doesn't match your columns, every value is drawn at the **wrong electrode**, with no error. The map still looks plausible, which makes it a dangerous bug." },
  ],
  finish: [
    { q: "What should I learn next?", a: "Try **Body signals in action** (heart, muscle and brain, with Python for each), then the next chapters on filters, frequency analysis and artifact cleaning as they come out." },
    { q: "Can I run all of this on my own data?", a: "Yes. Upload your recording at the top of the page; every lesson, challenge and Python script switches to it. Download the notebook to run the same steps in Jupyter or Colab." },
  ],
};

let seq = 0;
const id = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;

export function LessonChat({ lessonId, lessonTitle, faq, context: ctxText }: { lessonId: string; lessonTitle: string; faq?: { q: string; a: string }[]; context?: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [prev, setPrev] = useState(lessonId);
  const list = useRef<HTMLDivElement>(null);

  // moving to another lesson: keep the conversation, mark where the new lesson starts
  if (prev !== lessonId) { setPrev(lessonId); setMsgs((m) => (m.length ? [...m, { id: id(), role: "note", text: lessonTitle }] : m)); }

  useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs, busy]);

  const ask = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    setInput("");
    const hit = (faq ?? FAQ[lessonId] ?? []).find((f) => f.q === question);
    if (hit) { setMsgs((m) => [...m, { id: id(), role: "user", text: question }, { id: id(), role: "bot", text: hit.a, local: true }]); return; }
    setMsgs((m) => [...m, { id: id(), role: "user", text: question }]);
    setBusy(true);
    try {
      const context = ctxText ?? `I'm on the PiEEG Academy lesson "${lessonTitle}" (Chapter 0, EEG signal processing: ${LESSON_TOPIC[lessonId] ?? "EEG"}). `;
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: (context + question).slice(0, 1000) }) });
      const data = (await res.json().catch(() => null)) as { answer?: string; sources?: Source[]; error?: string } | null;
      if (!res.ok || !data?.answer) {
        const offline = res.status === 503;
        throw new Error(offline ? "Buddy isn't connected on this server yet, so I can only answer the quick questions above. (The site needs PIEEG_AGENT_API_URL and PIEEG_API_KEY.)" : data?.error || "Buddy could not answer right now. Please try again.");
      }
      setMsgs((m) => [...m, { id: id(), role: "bot", text: data.answer!, sources: Array.isArray(data.sources) ? data.sources.slice(0, 3) : [] }]);
    } catch (e) {
      setMsgs((m) => [...m, { id: id(), role: "bot", text: e instanceof Error ? e.message : "Chat is temporarily unavailable.", error: true }]);
    } finally { setBusy(false); }
  };

  const faqs = faq ?? FAQ[lessonId] ?? [];
  return (
    <div className="lc">
      <div className="lc-head">
        <span className="lc-ico"><Bot size={16} /><i /></span>
        <div><b>Ask about this lesson</b><span>Buddy · PiEEG assistant</span></div>
        {msgs.length > 0 && <button type="button" className="lc-reset" onClick={() => setMsgs([])} title="Clear the chat"><RotateCcw size={13} /></button>}
      </div>
      <div className="lc-list" ref={list} aria-live="polite">
        {msgs.length === 0 && <p className="lc-hello">Stuck on <b>{lessonTitle}</b>? Pick a question or type your own.</p>}
        {msgs.map((m) => m.role === "note"
          ? <div key={m.id} className="lc-note"><span>{m.text}</span></div>
          : (
            <div key={m.id} className={`lc-msg ${m.role} ${m.error ? "err" : ""}`}>
              {m.role === "bot" ? <div className="lc-md"><ReactMarkdown>{m.text}</ReactMarkdown></div> : m.text}
              {m.local && <em className="lc-tag">from this lesson</em>}
              {m.sources && m.sources.length > 0 && (
                <div className="lc-src">{m.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={11} /> {s.title}</a>)}</div>
              )}
            </div>
          ))}
        {busy && <div className="lc-msg bot"><Loader2 size={14} className="spin" /> Buddy is thinking…</div>}
      </div>
      <div className="lc-chips">
        {faqs.map((f) => <button key={f.q} type="button" onClick={() => ask(f.q)} disabled={busy}>{f.q}</button>)}
      </div>
      <form className="lc-form" onSubmit={(e: FormEvent) => { e.preventDefault(); ask(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask anything about this step…" maxLength={700} aria-label="Your question" />
        <button type="submit" disabled={busy || !input.trim()} aria-label="Send"><Send size={15} /></button>
      </form>
      <p className="lc-foot">Typed questions go to PiEEG Buddy. Answers can be wrong; check the docs.</p>
    </div>
  );
}
