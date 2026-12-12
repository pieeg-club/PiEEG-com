"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, PlayCircle, Upload, Database, Sparkles, Play, Pause, AlertTriangle, Download, Award, ArrowRight, RotateCcw, Code2 } from "lucide-react";
import { GuideSays, type Line } from "./Guide";
import { LinePlot, StackPlot, SpectrumPlot, Heatmap, Matrix, Scatter, Topomap, Landscape, CH_COLORS, cmapGradient, type CmapName } from "./charts";
import { ADC_SCALE, SAMPLE_NAMES, posOf, type Dataset } from "./data";
import { applyFilter, filterSos, freqResponse, welch, mean, percentile, pearson, robustStd, NOTEBOOK_FILTER, bandPower, type FilterSettings } from "./dsp";
import ElectrodeGame from "./ElectrodeGame";
import { PyRun } from "./PyRunner";
import { PY_LESSON, PY_TRY, datasetCsv } from "./pyLessons";
import { shuffled, FinalCheck, type CheckQ } from "./learn";
import { testPoints } from "./profile";

/* ------------------------------------------------------------------ shared context */
export type Facts = {
  duration: number; noisy: [number, number]; mains: 0 | 50 | 60; best: [number, number, number]; worst: [number, number, number];
  peak: { ch: number; t: number; v: number }; dc: number[]; corr: number[][];
};
export type Ctx = {
  ds: Dataset; filt: Float64Array[]; facts: Facts; filter: FilterSettings; setFilter: (f: FilterSettings) => void;
  award: (id: string, xp: number) => void; got: Set<string>; earned: Record<string, number>; openLecture: (t: number) => void;
  missed: Record<string, true>; markMissed: (id: string) => void;
  attempts: Record<string, number>; fail: (id: string, n?: number) => void; pointsOf: (id: string) => number | undefined;
  setDataset: (d: Dataset | "sample") => void; openUpload: () => void; next: () => void;
};
const fmt1 = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1));
const isSample = (c: Ctx) => c.ds.source === "sample";

/* ------------------------------------------------------------------ building blocks */
export function LectureButton({ ctx, t, label }: { ctx: Ctx; t: number; label?: string }) {
  const m = Math.floor(t / 60), s = String(Math.floor(t % 60)).padStart(2, "0");
  // the lesson's own clip plays in the "Ildar explains" card; other times open the full lecture
  const own = label === undefined;
  return <button type="button" className="chip-btn" onClick={() => (own ? window.dispatchEvent(new Event("acad-play-clip")) : ctx.openLecture(t))}><PlayCircle size={15} /> {label ?? "Watch Ildar explain this"} · {m}:{s}</button>;
}

export function CodeBlock({ code, title = "Python · from the course notebook" }: { code: string; title?: string }) {
  const [open, setOpen] = useState(false), [ok, setOk] = useState(false);
  return (
    <div className={`code ${open ? "open" : ""}`}>
      <button type="button" className="code-head" onClick={() => setOpen(!open)} aria-expanded={open}><Code2 size={15} /> {title} <span>{open ? "hide" : "show"}</span></button>
      {open && (
        <div className="code-body">
          <button type="button" className="code-copy" onClick={() => { navigator.clipboard?.writeText(code); setOk(true); setTimeout(() => setOk(false), 1200); }}>{ok ? <Check size={14} /> : <Copy size={14} />} {ok ? "Copied" : "Copy"}</button>
          <pre><code>{code}</code></pre>
        </div>
      )}
    </div>
  );
}

/** Complete, editable Python for a lesson that runs in the browser on the current recording. */
function PyBlock({ ctx, id, ch = 0, t0 }: { ctx: Ctx; id: string; ch?: number; t0?: number }) {
  const t0r = t0 === undefined ? undefined : Math.round(t0 * 2) / 2;
  const code = useMemo(() => PY_LESSON[id]({ ds: ctx.ds, filter: ctx.filter, ch, t0: t0r }), [id, ctx.ds, ctx.filter, ch, t0r]);
  const csv = useRef<{ id: string; text: string } | null>(null);
  const files = () => {
    if (!csv.current || csv.current.id !== ctx.ds.id) csv.current = { id: ctx.ds.id, text: datasetCsv(ctx.ds) };
    return { "dataset.csv": csv.current.text };
  };
  return <PyRun code={code} files={files} filename={`chapter0_${id}.py`} title="Python · run it here" tasks={PY_TRY[id]}
    note={<>Complete script: it reads <code>dataset.csv</code> ({ctx.ds.source === "sample" ? "the sample recording" : ctx.ds.name}) like the notebook. Edit it and press <b>Run</b> (Ctrl + Enter).</>} />;
}

function Challenge({ id, ctx, title, children, solved }: { id: string; ctx: Ctx; xp: number; title: string; children: React.ReactNode; solved?: boolean }) {
  const done = ctx.got.has(id) || solved;
  return (
    <div className={`challenge ${done ? "solved" : ""}`}>
      <div className="challenge-head"><Sparkles size={16} /> <b>Challenge</b> · {title} <span className="xp">{done ? <><Check size={14} /> +{ctx.pointsOf(id) ?? testPoints(0)} pts</> : `+${testPoints(ctx.attempts[id] ?? 0)} pts`}</span></div>
      {children}
    </div>
  );
}

/** Practice question: options shuffled, a wrong pick gives a hint and another try.
 *  Full XP for a correct first try, half after a retry. */
export function Quiz({ id, ctx, xp = 20, q, options, correct, explain, hint }: { id: string; ctx: Ctx; xp?: number; q: string; options: string[]; correct: number; explain: string; hint?: string }) {
  const order = useMemo(() => shuffled(`quiz8:${id}`, options.length), [id, options.length]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const earned = ctx.earned[id];
  const solved = right || earned !== undefined;
  const pickIt = (i: number) => {
    if (solved || wrong.includes(i)) return;
    if (i === correct) { setRight(true); ctx.award(id, wrong.length ? Math.round(xp / 2) : xp); }
    else { setWrong((w) => [...w, i]); ctx.markMissed(id); }
  };
  return (
    <div className={`quiz ${solved ? "solved" : ""}`}>
      <div className="quiz-q"><b>Checkpoint</b> {q} <span className="xp">{solved ? <><Check size={14} /> +{ctx.pointsOf(id) ?? testPoints(wrong.length)} pts</> : `+${testPoints(ctx.attempts[id] ?? 0)} pts${(ctx.attempts[id] ?? 0) === 0 ? " first try" : ""}`}</span></div>
      <div className="quiz-opts">
        {order.map((i) => (
          <button key={i} type="button" disabled={solved || wrong.includes(i)} className={`quiz-opt ${solved && i === correct ? "right" : ""} ${wrong.includes(i) ? "wrong" : ""}`}
            onClick={() => pickIt(i)}>{options[i]}</button>
        ))}
      </div>
      {solved && <p className="quiz-explain good">{wrong.length ? "Got it on the next try. " : "Correct! "}{explain}</p>}
      {!solved && wrong.length > 0 && <p className="quiz-explain bad"><b>Not quite.</b> {hint ?? "Read Octa's explanation above again, then try another answer."}</p>}
    </div>
  );
}

function ChannelChips({ names, value, onChange, multi = false, values = [] }: { names: string[]; value?: number; onChange: (i: number) => void; multi?: boolean; values?: number[] }) {
  return (
    <div className="chips" role="group">
      {names.map((n, i) => {
        const on = multi ? values.includes(i) : value === i;
        return <button key={i} type="button" className={`chip ${on ? "on" : ""}`} style={{ ["--c" as string]: CH_COLORS[i % CH_COLORS.length] }} onClick={() => onChange(i)} aria-pressed={on}><i />{n}</button>;
      })}
    </div>
  );
}

function Slider({ label, value, min, max, step = 1, onChange, unit = "", fmt }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; unit?: string; fmt?: (v: number) => string }) {
  return (
    <label className="slider">
      <span>{label}<b>{fmt ? fmt(value) : value}{unit}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Seg<T extends string | number | boolean>({ options, value, onChange }: { options: { v: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return <div className="seg" role="group">{options.map((o) => <button key={String(o.v)} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)}>{o.label}</button>)}</div>;
}

function Panel({ title, children, right }: { title?: string; children: React.ReactNode; right?: React.ReactNode }) {
  return <section className="panel">{(title || right) && <div className="panel-head">{title && <h4>{title}</h4>}{right}</div>}{children}</section>;
}

/* ================================================================== LESSONS */

/* 0 ---------------------------------------------------------------- mission briefing */
function Briefing({ ctx }: { ctx: Ctx }) {
  const s = isSample(ctx);
  const lines: Line[] = [
    { text: "Hi, I'm **Octa**! Eight arms, eight channels: I was practically built for EEG.", mood: "happy" },
    { text: s ? "Today we open a real recording: **28 seconds of EEG from an IronBCI board**. The volunteer blinked and chewed, and mains power was nearby. The file holds clues to all three." : `Today we open **your recording**: ${ctx.ds.names.length} channels at ${ctx.ds.fs} Hz. Let's find out what's hiding in it.`, mood: "talk" },
    { text: "Your mission: become a **signal detective**. You'll read the file, clean it, and turn it into brain maps, step by step, like Chapter 0 of the course notebook.", mood: "wow" },
    { text: "Every lesson has a challenge. Solve it to earn **XP**. First, choose your evidence below, then wire up the headset.", mood: "happy" },
  ];
  return (
    <>
      <GuideSays lines={lines} sceneKey={"brief" + ctx.ds.id} onDone={ctx.next} doneLabel="Wire up the headset" />
      <div className="grid2">
        <button type="button" className={`source ${s ? "on" : ""}`} onClick={() => ctx.setDataset("sample")}>
          <Database size={22} />
          <b>PiEEG sample recording</b>
          <span>IronBCI · 8 channels · 250 Hz · 28 s<br />Fz, Cz, Pz, T3, C3, Fp1, C4, T4</span>
          <em>{s ? "In use" : "Use the sample"}</em>
        </button>
        <button type="button" className={`source ${!s ? "on" : ""}`} onClick={ctx.openUpload}>
          <Upload size={22} />
          <b>Your own recording</b>
          <span>CSV, TXT or Excel (.xlsx). One column per channel.<br />Your file never leaves your browser.</span>
          <em>{!s ? `In use: ${ctx.ds.name}` : "Upload a file"}</em>
        </button>
      </div>
      <Panel title="What you'll do in this chapter">
        <ol className="learn-list">
          <li>Place electrodes with the 10-20 system</li><li>Open an EEG file and understand rows and columns</li><li>Convert ADC counts into microvolts</li>
          <li>Plot a channel and hunt for artifacts</li><li>Design a band-pass filter and see it in time and frequency</li><li>Read all channels, heatmaps and a 3D landscape</li>
          <li>Find channels that move together (correlation)</li><li>Draw brain maps (topomaps), like MNE does</li>
        </ol>
        <div className="row-gap"><LectureButton ctx={ctx} t={0} label="Watch the full lecture" /></div>
      </Panel>
    </>
  );
}

/* 1 ---------------------------------------------------------------- electrode game */
function Wire({ ctx }: { ctx: Ctx }) {
  const [phase, setPhase] = useState<"talk" | "play" | "done">(ctx.got.has("wire") ? "done" : "talk");
  const lines: Line[] = [
    { text: "Before a single number exists, someone puts electrodes on a head. Positions follow the **international 10-20 system**.", mood: "talk" },
    { text: "Letters tell the region: **Fp** pre-frontal, **F** frontal, **C** central, **T** temporal, **P** parietal, **O** occipital. **Odd numbers are left, even are right, z is the midline**.", mood: "think" },
    { text: "IronBCI has **8 channels plus REF and BIAS** ear clips. Drag every cable to its spot. Fewer mistakes, more stars!", mood: "happy" },
  ];
  const usable = ctx.ds.names.filter((n) => posOf(n)).length;
  if (!usable) return (
    <>
      <GuideSays lines={[{ text: "Your channels don't have 10-20 names, so I can't place them on a head. Rename them in the upload dialog (for example Fz, C3, O1) or play with the sample.", mood: "oops" }]} sceneKey="wire-none" onDone={ctx.next} doneLabel="Skip to the data" />
      <button type="button" className="btn-ghost" onClick={ctx.openUpload}>Rename my channels</button>
    </>
  );
  return (
    <>
      {phase === "talk" && <GuideSays lines={lines} sceneKey="wire" onDone={() => setPhase("play")} doneLabel="Start the game" />}
      {phase === "play" && <ElectrodeGame names={ctx.ds.names} preview={ctx.filt} fs={ctx.ds.fs} onSkip={() => { setPhase("done"); ctx.next(); }}
        onComplete={(r) => { ctx.fail("wire", 3 - r.stars); ctx.award("wire", 20 + r.stars * 20); setPhase("done"); ctx.next(); }} />}
      {phase === "done" && (
        <>
          <GuideSays lines={[{ text: "Headset wired! You can replay the game any time. Now let's open the file it produced.", mood: "party" }]} sceneKey="wire-done" onDone={ctx.next} doneLabel="Open the file" />
          <button type="button" className="btn-ghost" onClick={() => setPhase("play")}><RotateCcw size={14} /> Play again</button>
        </>
      )}
    </>
  );
}

/* 2 ---------------------------------------------------------------- the data table */
function TableLesson({ ctx }: { ctx: Ctx }) {
  const { ds } = ctx, n = ds.raw[0].length;
  const [row, setRow] = useState(0), [hover, setHover] = useState<number | null>(null);
  const rows = Array.from({ length: 12 }, (_, k) => row + k).filter((r) => r < n);
  const dur = n / ds.fs;
  const opts = useMemo(() => {
    const right = `${dur.toFixed(2)} s`, a = [right, `${(n / 1000).toFixed(2)} s`, `${(n * ds.fs / 1000).toFixed(0)} s`, `${(n / 60).toFixed(1)} s`];
    return a;
  }, [dur, n, ds.fs]);
  return (
    <>
      <GuideSays sceneKey="table" lines={[
        { text: "This is what the headset wrote. **Each column is a channel** and **each row is one sample**, one moment in time.", mood: "talk" },
        { text: `The board takes **${ds.fs} samples per second** (the sampling rate). So row 250 is exactly one second after row 0. Hover a row to see its time.`, mood: "think" },
        { text: "In the notebook, `pandas.read_excel` loads the file into a table just like this one.", mood: "happy" },
      ]} />
      <Panel title={`${ds.name}`} right={<span className="muted">{n.toLocaleString()} rows × {ds.names.length} columns</span>}>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>row</th><th>time</th>{ds.names.map((nm, i) => <th key={i} style={{ color: CH_COLORS[i % CH_COLORS.length] }}>{nm}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r} onMouseEnter={() => setHover(r)} onMouseLeave={() => setHover(null)} className={hover === r ? "hl" : ""}>
                  <td className="muted">{r}</td><td className="muted">{(r / ds.fs).toFixed(3)} s</td>
                  {ds.raw.map((c, i) => <td key={i}>{c[r].toFixed(1)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Slider label="Scroll through the file · first row shown " value={row} min={0} max={Math.max(0, n - 12)} step={1} onChange={setRow} />
        <div className="facts">
          <div><b>{n.toLocaleString()}</b><span>samples per channel</span></div>
          <div><b>{ds.names.length}</b><span>channels</span></div>
          <div><b>{ds.fs} Hz</b><span>sampling rate</span></div>
          <div><b>?</b><span>duration</span></div>
        </div>
      </Panel>
      <Quiz id="q-duration" hint="Duration = number of samples ÷ samples per second." ctx={ctx} q={`The file has ${n.toLocaleString()} samples at ${ds.fs} Hz. How long is the recording?`} options={opts} correct={0}
        explain={`Duration = samples ÷ sampling rate = ${n} ÷ ${ds.fs} = ${dur.toFixed(2)} seconds.`} />
      <PyBlock ctx={ctx} id="table" />
      <LectureButton ctx={ctx} t={45} />
    </>
  );
}

/* 3 ---------------------------------------------------------------- ADC → µV */
function Units({ ctx }: { ctx: Ctx }) {
  const { ds, facts } = ctx;
  const [counts, setCounts] = useState(23899);
  const adc = ds.units === "adc24";
  const m0 = mean(ds.raw[0]);
  const right = adc ? m0 * ADC_SCALE : m0;
  const options = [right, right * 10, right / 10, right / 1000].map((v) => `${v.toFixed(v > 100 ? 0 : 1)} µV`);
  return (
    <>
      <GuideSays sceneKey="units" lines={adc ? [
        { text: "Those numbers aren't volts yet. They are **ADC counts**: the board's 24-bit converter reports which of its **16,777,215 steps** it measured.", mood: "talk" },
        { text: `The notebook turns them into microvolts with **µV = counts × 4.5 ÷ 16,777,215 × 1,000,000**: about **${ADC_SCALE.toFixed(3)} µV** per step. Tiny! (The exact factor depends on the ADC's gain; see "Go deeper" below.)`, mood: "think" },
        { text: `Notice the channels sit at thousands of µV (up to ${fmt1(Math.max(...facts.dc.map(Math.abs)))} µV). Brain waves are only **10–100 µV**. That huge constant part is the **DC offset** from the electrodes, not the brain. We'll remove it soon.`, mood: "wow" },
      ] : [
        { text: "Your file already looks like microvolts, so no conversion is needed. But let's still see how raw ADC counts become µV.", mood: "talk" },
        { text: `For a 24-bit ADC with a 4.5 V reference: **µV = counts × 4.5 ÷ 16,777,215 × 1,000,000**, about **${ADC_SCALE.toFixed(3)} µV** per step.`, mood: "think" },
      ]} />
      <Panel title="Counts → microvolts converter">
        <Slider label="ADC counts " value={counts} min={0} max={200000} step={1} onChange={setCounts} fmt={(v) => v.toLocaleString()} />
        <div className="convert">
          <div><span>counts</span><b>{counts.toLocaleString()}</b></div>
          <ArrowRight size={18} />
          <div><span>volts</span><b>{(counts * 4.5 / 16777215).toExponential(3)} V</b></div>
          <ArrowRight size={18} />
          <div className="hl"><span>microvolts</span><b>{(counts * ADC_SCALE).toFixed(2)} µV</b></div>
        </div>
        <div className="scale-bar">
          <div style={{ width: `${Math.min(100, (100 / 6000) * 100)}%` }} className="eeg">typical EEG ≈ 100 µV</div>
          <div style={{ width: `${Math.min(100, ((counts * ADC_SCALE) / 6000) * 100)}%` }} className="you">your value</div>
        </div>
        <p className="muted small">One count = {ADC_SCALE.toFixed(4)} µV. A 100 µV brain wave is only about {Math.round(100 / ADC_SCALE)} counts tall, which is why a 24-bit ADC matters.</p>
      </Panel>
      <Quiz id="q-units" hint="Multiply the counts by about 0.27 (4.5 ÷ 16,777,215 × 1,000,000)." ctx={ctx} q={`Channel ${ds.names[0]} averages ${m0.toFixed(0)} ${adc ? "counts" : "µV"}. What is that in microvolts?`} options={options} correct={0}
        explain={adc ? `${m0.toFixed(0)} × ${ADC_SCALE.toFixed(4)} ≈ ${right.toFixed(0)} µV. Far bigger than brain activity: that's the DC offset.` : "The values are already in microvolts."} />
      <PyBlock ctx={ctx} id="units" />
      <LectureButton ctx={ctx} t={210} />
    </>
  );
}

/* 4 ---------------------------------------------------------------- first plot */
function FirstPlot({ ctx }: { ctx: Ctx }) {
  const { ds, facts } = ctx, fs = ds.fs, dur = facts.duration;
  const [ch, setCh] = useState(facts.peak.ch), [view, setView] = useState<[number, number]>([0, dur]);
  const [dc, setDc] = useState(false), [samples, setSamples] = useState(true);
  const [mark, setMark] = useState<{ t: number; v: number; ok: boolean } | null>(null);
  const y = useMemo(() => { const m = mean(ds.uv[ch]); return dc ? Float64Array.from(ds.uv[ch], (v) => v - m) : ds.uv[ch]; }, [ds, ch, dc]);
  const thr = useMemo(() => 4 * robustStd(ctx.filt[ch]), [ctx.filt, ch]);
  return (
    <>
      <GuideSays sceneKey="plot" lines={[
        { text: `Time for your first plot! This is channel **${ds.names[ch]}** in µV, the same plot as the notebook's \`plt.plot\`.`, mood: "talk" },
        { text: "See the slow wandering and the sharp spikes? The wander is **drift**; the spikes are **artifacts** like blinks or jaw movements. Scroll to zoom, drag to pan.", mood: "think" },
        { text: "**Your challenge:** click on a big spike. I'll measure it for you.", mood: "happy" },
      ]} />
      <Panel title="Signal of one channel" right={<div className="row-gap"><Seg options={[{ v: true, label: "samples" }, { v: false, label: "seconds" }]} value={samples} onChange={setSamples} /><label className="toggle"><input type="checkbox" checked={dc} onChange={(e) => setDc(e.target.checked)} /> remove DC offset</label></div>}>
        <ChannelChips names={ds.names} value={ch} onChange={(i) => { setCh(i); setMark(null); }} />
        <LinePlot series={[{ y, color: CH_COLORS[ch % CH_COLORS.length], width: 1.2 }]} fs={fs} t0={view[0]} t1={view[1]} height={300} sampleAxis={samples}
          onView={(a, b) => setView([a, b])}
          markers={mark ? [{ t: mark.t, label: `${mark.v > 0 ? "+" : ""}${mark.v.toFixed(0)} µV`, color: mark.ok ? "#16a34a" : "#f59e0b" }] : []}
          onPick={(t) => {
            const f = ctx.filt[ch], i0 = Math.max(0, Math.round((t - 0.25) * fs)), i1 = Math.min(f.length - 1, Math.round((t + 0.25) * fs));
            let bi = i0; for (let i = i0; i <= i1; i++) if (Math.abs(f[i]) > Math.abs(f[bi])) bi = i;
            const ok = Math.abs(f[bi]) > thr; setMark({ t: bi / fs, v: f[bi], ok }); if (ok) ctx.award("spike", 25); else ctx.markMissed("spike");
          }} />
        <div className="row-gap"><button type="button" className="btn-ghost" onClick={() => setView([0, dur])}>Show everything</button><button type="button" className="btn-ghost" onClick={() => setView([Math.max(0, facts.peak.t - 2), Math.min(dur, facts.peak.t + 2)])}>Zoom to the biggest event</button><span className="muted small">{view[0].toFixed(1)}–{view[1].toFixed(1)} s</span></div>
      </Panel>
      <Challenge id="spike" ctx={ctx} xp={25} title="Click a spike in the plot">
        {mark ? <p>{mark.ok ? <>Nice catch! <b>{mark.v.toFixed(0)} µV</b> at <b>{mark.t.toFixed(2)} s</b>, more than 4× the channel&apos;s normal level ({thr.toFixed(0)} µV). Brain waves rarely do that; muscles and eyes do.</> : <>That point is only {Math.abs(mark.v).toFixed(0)} µV after cleaning, ordinary background. Look for a sharper, taller peak (above ~{thr.toFixed(0)} µV).</>}</p> : <p>Click anywhere on the line. I&apos;ll find the peak near your click.</p>}
      </Challenge>
      <PyBlock ctx={ctx} id="plot" ch={ch} />
      <LectureButton ctx={ctx} t={90} />
    </>
  );
}

/* 5 ---------------------------------------------------------------- band-pass filter */
function FilterLab({ ctx }: { ctx: Ctx }) {
  const { ds, facts, filter: F, setFilter } = ctx, fs = ds.fs;
  const [ch, setCh] = useState(facts.mains ? facts.noisy[0] : 0);
  const [t0, setT0] = useState(Math.max(0, Math.min(facts.duration - 4, facts.peak.t - 2)));
  const [pick, setPick] = useState<number | null>(null);
  const centered = useMemo(() => { const m = mean(ds.uv[ch]); return Float64Array.from(ds.uv[ch], (v) => v - m); }, [ds, ch]);
  const filtered = useMemo(() => applyFilter(ds.uv[ch], fs, F), [ds, ch, fs, F]);
  const before = useMemo(() => welch(centered, fs, 1024), [centered, fs]);
  const after = useMemo(() => welch(filtered, fs, 1024), [filtered, fs]);
  const resp = useMemo(() => { const f = Array.from({ length: 400 }, (_, i) => ((i + 1) / 400) * (fs / 2)); return { f, p: freqResponse(filterSos(fs, F), fs, f) }; }, [fs, F]);
  const set = (p: Partial<FilterSettings>) => setFilter({ ...F, ...p });
  const fmax = Math.min(fs / 2, 70);
  return (
    <>
      <GuideSays sceneKey="filter" lines={[
        { text: "Raw EEG is messy: slow drift below 1 Hz, muscle buzz above 30 Hz, and often a **power-line hum** at 50 or 60 Hz. A **band-pass filter** keeps only the band we care about.", mood: "talk" },
        { text: "The notebook uses a **high-pass at 1 Hz** (removes drift) and a **low-pass at 25 Hz** (removes fast noise). Move the sliders and watch three views change together.", mood: "think" },
        { text: facts.mains ? `**Challenge:** in the spectrum, click the sharp peak made by the power line. Hint: this recording has a strong one.` : "**Challenge:** shape a filter, then look at how the spectrum changes.", mood: "happy" },
      ]} />
      <Panel title="Filter designer" right={<div className="row-gap">
        <button type="button" className="btn-ghost" onClick={() => setFilter(NOTEBOOK_FILTER)}>Notebook: 1–25 Hz</button>
        <button type="button" className="btn-ghost" onClick={() => setFilter({ hp: 0.5, lp: 40, hpOrder: 4, lpOrder: 4, notch: (facts.mains || 50) as 50 | 60, zeroPhaseLp: true })}>Clinical: 0.5–40 Hz + notch</button>
      </div>}>
        <div className="controls">
          <Slider label="High-pass (cut below) " value={F.hp} min={0} max={10} step={0.1} unit=" Hz" onChange={(v) => set({ hp: v })} fmt={(v) => (v === 0 ? "off" : v.toFixed(1))} />
          <Slider label="Low-pass (cut above) " value={F.lp} min={5} max={Math.floor(fs / 2) - 1} step={1} unit=" Hz" onChange={(v) => set({ lp: v })} />
          <Slider label="High-pass order " value={F.hpOrder} min={1} max={8} onChange={(v) => set({ hpOrder: v })} />
          <Slider label="Low-pass order " value={F.lpOrder} min={1} max={8} onChange={(v) => set({ lpOrder: v })} />
          <div className="ctl-group"><span>Notch (power line)</span><Seg options={[{ v: 0 as const, label: "off" }, { v: 50 as const, label: "50 Hz" }, { v: 60 as const, label: "60 Hz" }]} value={F.notch} onChange={(v) => set({ notch: v })} /></div>
          <label className="toggle"><input type="checkbox" checked={F.zeroPhaseLp} onChange={(e) => set({ zeroPhaseLp: e.target.checked })} /> zero-phase low-pass (filtfilt): no time delay</label>
        </div>
        <p className="muted small">These settings now apply to the rest of the course: every later plot uses your filter.</p>
      </Panel>
      <ChannelChips names={ds.names} value={ch} onChange={setCh} />
      <Panel title="1 · In time: before (grey) and after (colour)" right={<span className="muted small">{t0.toFixed(1)}–{(t0 + 4).toFixed(1)} s</span>}>
        <LinePlot series={[{ y: centered, color: "#9ca3af", width: 1, alpha: 0.8 }, { y: filtered, color: CH_COLORS[ch % CH_COLORS.length], width: 1.6 }]} fs={fs} t0={t0} t1={t0 + 4} height={240} onView={(a) => setT0(a)} />
        <Slider label="Window start " value={t0} min={0} max={Math.max(0, facts.duration - 4)} step={0.1} unit=" s" onChange={setT0} fmt={(v) => v.toFixed(1)} />
      </Panel>
      <div className="grid2">
        <Panel title="2 · The filter's shape |H(f)|">
          <SpectrumPlot curves={[{ f: resp.f, p: resp.p, color: "#8b5cf6" }]} fmax={fmax} height={220} log={false} yLabel="gain" markers={[...(F.hp ? [{ f: F.hp, label: "HP" }] : []), { f: F.lp, label: "LP" }]} />
          <p className="muted small">Gain 1 = passes, 0 = blocked. Higher order = steeper edge.</p>
        </Panel>
        <Panel title="3 · In frequency: spectrum before / after">
          <SpectrumPlot curves={[{ f: before.f, p: before.p, color: "#9ca3af", dash: true }, { f: after.f, p: after.p, color: CH_COLORS[ch % CH_COLORS.length] }]} fmax={fmax} height={220}
            markers={pick !== null ? [{ f: pick, label: `${pick.toFixed(1)} Hz`, color: facts.mains && Math.abs(pick - facts.mains) < 2.5 ? "#16a34a" : "#f59e0b" }] : []}
            onPick={(f) => { setPick(f); if (!facts.mains) return; if (Math.abs(f - facts.mains) < 2.5) ctx.award("mains", 30); else ctx.markMissed("mains"); }} />
          <p className="muted small">Grey dashed = raw. Click a peak to measure it.</p>
        </Panel>
      </div>
      <Challenge id="mains" ctx={ctx} xp={30} title={facts.mains ? "Click the power-line peak in the spectrum" : "Explore the spectrum"} solved={!facts.mains && pick !== null}>
        <p>{pick === null ? "Click on the spectrum plot." : facts.mains && Math.abs(pick - facts.mains) < 2.5 ? <>Found it: <b>{facts.mains} Hz</b>, the frequency of the mains electricity where this was recorded. Turn on the <b>{facts.mains} Hz notch</b> and watch it vanish, or keep the low-pass below it.</> : <>That&apos;s {pick.toFixed(1)} Hz. {facts.mains ? `The power-line peak is a thin, tall spike further right: look near ${facts.mains} Hz with the low-pass set above it.` : "This recording has no strong power-line peak."}</>}</p>
      </Challenge>
      <Quiz id="q-filter" hint="Drift and DC are the slowest parts of the signal. Which filter blocks slow changes?" ctx={ctx} q="Which part of the filter removes the slow drift and the DC offset?" options={["The high-pass filter", "The low-pass filter", "The notch filter", "Converting to µV"]} correct={0}
        explain="A high-pass lets fast changes through and blocks slow ones. DC offset (0 Hz) and drift (< 1 Hz) are the slowest of all." />
      <PyBlock ctx={ctx} id="filter" ch={ch} t0={t0} />
      <LectureButton ctx={ctx} t={150} />
    </>
  );
}

/* 6 ---------------------------------------------------------------- all channels */
function AllChannels({ ctx }: { ctx: Ctx }) {
  const { ds, facts, filt } = ctx, fs = ds.fs, dur = facts.duration;
  const [scale, setScale] = useState(() => Math.max(5, Math.round(percentile(filt.flatMap((c) => Array.from(c.filter((_, i) => i % 5 === 0)).map(Math.abs)), 99))));
  const [win, setWin] = useState(Math.min(10, dur)), [t0, setT0] = useState(0);
  const [sel, setSel] = useState<number[]>([]), [checked, setChecked] = useState(false);
  const ok = checked && sel.length === 2 && facts.noisy.every((x) => sel.includes(x));
  const temporal = facts.noisy.every((i) => /^T/i.test(ds.names[i]));
  return (
    <>
      <GuideSays sceneKey="stack" lines={[
        { text: "One channel tells a story; **all channels together** tell the whole case. This is how EEG is read in clinics: stacked, one lane per electrode.", mood: "talk" },
        { text: "Some lanes are calm, some are buzzing. Buzzing is usually **muscle (EMG)**: jaw, forehead or neck muscles are far louder than the brain.", mood: "think" },
        { text: "**Challenge:** pick the **two noisiest channels**, then check your answer.", mood: "happy" },
      ]} />
      <Panel title="All channels after your filter" right={<span className="muted small">{t0.toFixed(1)}–{(t0 + win).toFixed(1)} s</span>}>
        <StackPlot data={filt} names={ds.names} fs={fs} t0={t0} t1={t0 + win} scale={scale} height={Math.max(300, 52 * ds.names.length)} highlight={checked ? facts.noisy : []} />
        <div className="controls">
          <Slider label="Amplitude scale (half a lane) " value={scale} min={2} max={300} onChange={setScale} unit=" µV" />
          <Slider label="Window length " value={win} min={1} max={Math.max(1, Math.floor(dur))} onChange={(v) => { setWin(v); setT0(Math.min(t0, Math.max(0, dur - v))); }} unit=" s" />
          <Slider label="Window start " value={t0} min={0} max={Math.max(0, dur - win)} step={0.1} onChange={setT0} unit=" s" fmt={(v) => v.toFixed(1)} />
        </div>
      </Panel>
      <Challenge id="noisy" ctx={ctx} xp={30} title="Which two channels are the noisiest?">
        <ChannelChips names={ds.names} multi values={sel} onChange={(i) => { setChecked(false); setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i].slice(-2))); }} />
        <div className="row-gap"><button type="button" className="btn-primary" disabled={sel.length !== 2} onClick={() => { setChecked(true); if (facts.noisy.every((x) => sel.includes(x))) ctx.award("noisy", 30); else ctx.markMissed("noisy"); }}>Check</button></div>
        {checked && <p>{ok ? <>Exactly: <b>{ds.names[facts.noisy[0]]}</b> and <b>{ds.names[facts.noisy[1]]}</b>. {temporal ? "Both are temporal electrodes, right over the jaw muscles (temporalis). That buzz is chewing!" : "Their background level is the highest in the recording."}</> : <>Not quite. Look for the lanes with the thickest, fuzziest trace. The answer is highlighted in orange now: {ds.names[facts.noisy[0]]} and {ds.names[facts.noisy[1]]}.</>}</p>}
      </Challenge>
      <PyBlock ctx={ctx} id="stack" />
      <LectureButton ctx={ctx} t={195} />
    </>
  );
}

/* 7 ---------------------------------------------------------------- heatmap */
function HeatLesson({ ctx }: { ctx: Ctx }) {
  const { ds, facts, filt } = ctx, fs = ds.fs, dur = facts.duration;
  const [cmap, setCmap] = useState<CmapName>("viridis"), [clip, setClip] = useState(99);
  const [hover, setHover] = useState<{ ch: number; t: number; v: number } | null>(null);
  const [click, setClick] = useState<{ t: number; ok: boolean } | null>(null);
  const lim = useMemo(() => percentile(filt.flatMap((c) => Array.from(c.filter((_, i) => i % 4 === 0)).map(Math.abs)), clip), [filt, clip]);
  return (
    <>
      <GuideSays sceneKey="heat" lines={[
        { text: "A **heatmap** turns every sample into a colour: channels down, time across. Your eyes spot patterns in colour much faster than in wiggles.", mood: "talk" },
        { text: "Artifacts show up as **bright vertical stripes**: something that hit many channels at the same moment, like a blink or a jaw clench.", mood: "think" },
        { text: "**Challenge:** click on the strongest artifact in the heatmap.", mood: "happy" },
      ]} />
      <Panel title="EEG heatmap" right={<div className="row-gap"><Seg options={[{ v: "viridis" as CmapName, label: "viridis" }, { v: "rdbu" as CmapName, label: "red-blue" }, { v: "magma" as CmapName, label: "magma" }]} value={cmap} onChange={setCmap} /></div>}>
        <div onClick={() => { if (!hover) return; const ok = Math.abs(hover.t - facts.peak.t) < 1; setClick({ t: hover.t, ok }); if (ok) ctx.award("heat", 25); else ctx.markMissed("heat"); }}>
          <Heatmap data={filt} names={ds.names} fs={fs} t0={0} t1={dur} lo={cmap === "rdbu" ? -lim : -lim} hi={lim} cmap={cmap} height={Math.max(260, 40 * ds.names.length)} onHover={setHover} />
        </div>
        <div className="legend-row"><span>−{lim.toFixed(0)} µV</span><i style={{ background: cmapGradient(cmap) }} /><span>+{lim.toFixed(0)} µV</span>
          <span className="muted small">{hover ? `${ds.names[hover.ch]} · ${hover.t.toFixed(2)} s · ${hover.v.toFixed(1)} µV` : "hover the map"}</span></div>
        <Slider label="Colour range: clip at percentile " value={clip} min={90} max={100} step={0.5} onChange={setClip} fmt={(v) => v.toFixed(1)} />
        <p className="muted small">The notebook uses <code>plt.imshow(eeg_data, cmap=&apos;viridis&apos;)</code>. Lower the clip to make weak patterns visible; raise it to see only the biggest events.</p>
      </Panel>
      <Challenge id="heat" ctx={ctx} xp={25} title="Click the strongest artifact">
        <p>{!click ? "Click on the map." : click.ok ? <>Spot on! The biggest event is at <b>{facts.peak.t.toFixed(1)} s</b>, strongest on <b>{ds.names[facts.peak.ch]}</b> ({facts.peak.v.toFixed(0)} µV).</> : <>You clicked {click.t.toFixed(1)} s. The strongest stripe is elsewhere: try clipping the colours at 99.5 so only the biggest events stay bright.</>}</p>
      </Challenge>
      <PyBlock ctx={ctx} id="heat" />
      <LectureButton ctx={ctx} t={255} />
    </>
  );
}

/* 8 ---------------------------------------------------------------- 3D landscape */
function Land({ ctx }: { ctx: Ctx }) {
  const { ds, facts, filt } = ctx, fs = ds.fs, dur = facts.duration;
  const [mode, setMode] = useState<"points" | "ribbons">("points");
  const [win, setWin] = useState(Math.min(6, dur)), [t0, setT0] = useState(Math.max(0, Math.min(dur - 6, facts.peak.t - 3)));
  const lim = useMemo(() => percentile(filt.flatMap((c) => Array.from(c.filter((_, i) => i % 4 === 0)).map(Math.abs)), 99), [filt]);
  return (
    <>
      <GuideSays sceneKey="land" lines={[
        { text: "Same data, one more dimension: **time** goes along, **channels** go across, and **amplitude** is height. Artifacts become mountains.", mood: "wow" },
        { text: "Drag to rotate it. Look at how a big event rises on several channels at once, while quiet channels stay flat.", mood: "happy" },
      ]} />
      <Panel title="3D landscape" right={<Seg options={[{ v: "points" as const, label: "points (like the notebook)" }, { v: "ribbons" as const, label: "ribbons" }]} value={mode} onChange={setMode} />}>
        <Landscape data={filt} names={ds.names} fs={fs} t0={t0} t1={t0 + win} lo={-lim} hi={lim} mode={mode} height={400} onSpin={() => ctx.award("spin", 15)} />
        <div className="controls">
          <Slider label="Window length " value={win} min={1} max={Math.max(1, Math.floor(dur))} onChange={(v) => { setWin(v); setT0(Math.min(t0, Math.max(0, dur - v))); }} unit=" s" />
          <Slider label="Window start " value={t0} min={0} max={Math.max(0, dur - win)} step={0.1} onChange={setT0} unit=" s" fmt={(v) => v.toFixed(1)} />
        </div>
      </Panel>
      <Challenge id="spin" ctx={ctx} xp={15} title="Grab the landscape and spin it"><p>{ctx.got.has("spin") ? "You're a 3D pilot now. Try the ribbons view too." : "Drag on the 3D view."}</p></Challenge>
      <PyBlock ctx={ctx} id="land" t0={t0} />
      <LectureButton ctx={ctx} t={300} />
    </>
  );
}

/* 9 ---------------------------------------------------------------- correlation */
function Corr({ ctx }: { ctx: Ctx }) {
  const { ds, facts, filt } = ctx, fs = ds.fs;
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [found, setFound] = useState(false);
  const m = facts.corr;
  const [bi, bj, br] = facts.best, [wi, wj, wr] = facts.worst;
  return (
    <>
      <GuideSays sceneKey="corr" lines={[
        { text: "Do two electrodes see the same thing? The **correlation** r measures it: **+1** move together, **0** unrelated, **−1** mirror images.", mood: "talk" },
        { text: "Neighbouring electrodes often correlate because brain signals spread through the skull (**volume conduction**). A shared reference does it too.", mood: "think" },
        { text: "**Challenge:** click the cell of the pair that moves together most strongly.", mood: "happy" },
      ]} />
      <div className="grid2">
        <Panel title="Correlation matrix (after filtering)">
          <Matrix m={m} names={ds.names} sel={sel} size={Math.min(420, 70 + 44 * ds.names.length)} onSel={(i, j) => { if (i === j) return; setSel([i, j]); const ok = (i === bi && j === bj) || (i === bj && j === bi); if (ok) { setFound(true); ctx.award("corr", 30); } }} />
          <div className="legend-row"><span>−1</span><i style={{ background: cmapGradient("rdbu") }} /><span>+1</span></div>
        </Panel>
        <Panel title={sel ? `${ds.names[sel[0]]} vs ${ds.names[sel[1]]} · r = ${m[sel[0]][sel[1]].toFixed(2)}` : "Click a cell"}>
          {sel ? (
            <>
              <LinePlot series={[0, 1].map((k) => { const c = filt[sel[k]], s = Math.max(1e-9, robustStd(c)); return { y: Float64Array.from(c, (v) => v / s), color: CH_COLORS[sel[k] % CH_COLORS.length], width: 1.2 }; })} fs={fs} t0={Math.max(0, facts.peak.t - 2)} t1={Math.min(facts.duration, facts.peak.t + 2)} height={170} yLabel="z-score" />
              <Scatter a={filt[sel[0]]} b={filt[sel[1]]} la={ds.names[sel[0]]} lb={ds.names[sel[1]]} height={200} />
            </>
          ) : <p className="muted">The two traces and a scatter plot of every sample appear here. A tight diagonal cloud = strong correlation.</p>}
        </Panel>
      </div>
      <Challenge id="corr" ctx={ctx} xp={30} title="Find the most similar pair">
        <p>{found || ctx.got.has("corr") ? <>Yes: <b>{ds.names[bi]}</b> and <b>{ds.names[bj]}</b>, r = {br.toFixed(2)}. {posOf(ds.names[bi]) && posOf(ds.names[bj]) ? "Look where they sit on the head: close, or sharing the same reference signal." : ""} And the most opposite pair is {ds.names[wi]}–{ds.names[wj]} (r = {wr.toFixed(2)}): when one goes up, the other goes down.</> : "Hunt for the darkest red cell (off the diagonal: a channel always correlates 1.0 with itself)."}</p>
      </Challenge>
      <Quiz id="q-corr" hint="On the diagonal, what is each channel being compared with?" ctx={ctx} q="Why is the diagonal of the matrix always exactly 1?" options={["Every channel is perfectly correlated with itself", "Because of the band-pass filter", "Because the electrodes touch", "It's a plotting bug"]} correct={0} explain="The diagonal compares each channel with itself. The interesting information is off the diagonal." />
      <PyBlock ctx={ctx} id="corr" />
      <LectureButton ctx={ctx} t={360} />
    </>
  );
}

/* 10 --------------------------------------------------------------- topomap */
const WRONG_ORDER = ["Fp1", "Fz", "Cz", "Pz", "T3", "C3", "C4", "T4"];
function Topo({ ctx }: { ctx: Ctx }) {
  const { ds, facts, filt } = ctx, fs = ds.fs, dur = facts.duration;
  const [t, setT] = useState(facts.peak.t), [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<"instant" | "delta" | "theta" | "alpha" | "beta">("instant");
  const [trap, setTrap] = useState(false);
  const positioned = ds.names.filter((n) => posOf(n)).length;
  const canTrap = ds.source === "sample" && ds.names.join() === SAMPLE_NAMES.join();
  const names = trap && canTrap ? WRONG_ORDER : ds.names;
  const raf = useRef(0);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => { setT((x) => { const nx = x + ((now - last) / 1000) * 0.5; return nx >= dur - 0.01 ? 0 : nx; }); last = now; raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, dur]);
  const bands = { delta: [1, 4], theta: [4, 8], alpha: [8, 13], beta: [13, 30] } as const;
  const lim = useMemo(() => percentile(filt.flatMap((c) => Array.from(c.filter((_, i) => i % 4 === 0)).map(Math.abs)), 98), [filt]);
  const values = useMemo(() => {
    if (mode === "instant") return filt.map((c) => c[Math.min(c.length - 1, Math.round(t * fs))]);
    const [lo, hi] = bands[mode], i0 = Math.max(0, Math.round(t * fs)), i1 = Math.min(filt[0].length, i0 + 2 * fs);
    return ds.uv.map((c) => { const seg = applyFilterSeg(c, i0, i1); return Math.log10(bandPower(seg, fs, lo, hi) + 1e-6); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, t, filt, fs, ds]);
  const [vlo, vhi] = mode === "instant" ? [-lim, lim] : [Math.min(...values), Math.max(...values)];
  const snaps = [0, 7, 14, 21].filter((s) => s < dur);
  if (positioned < 3) return (
    <>
      <GuideSays sceneKey="topo-none" lines={[{ text: "Brain maps need to know **where** each electrode sits. Give your channels 10-20 names (Fz, C3, O1…) in the upload dialog, or switch to the sample.", mood: "oops" }]} />
      <div className="row-gap"><button type="button" className="btn-ghost" onClick={ctx.openUpload}>Rename channels</button><button type="button" className="btn-ghost" onClick={() => ctx.setDataset("sample")}>Use the sample</button></div>
    </>
  );
  return (
    <>
      <GuideSays sceneKey="topo" lines={[
        { text: "Final skill: the **topomap**. We put each channel's value at its spot on the head and fill the gaps between them. It's what MNE's `plot_topomap` draws.", mood: "wow" },
        { text: "Press play to watch activity move across the scalp. Switch to band power to see where slow or fast rhythms are strongest.", mood: "talk" },
        { text: canTrap ? "One trap catches almost everyone: the **channel names must be in the same order as the columns**. Flip the 'order trap' switch and see what goes wrong." : "Remember: the names must be in the same order as the columns, or every value lands on the wrong spot.", mood: "think" },
      ]} />
      <div className="grid2 topo-grid">
        <Panel title={mode === "instant" ? `Scalp map at ${t.toFixed(2)} s` : `${mode} power (log), ${t.toFixed(1)}–${(t + 2).toFixed(1)} s`}>
          <div className="topo-main"><Topomap names={names} values={values} lo={vlo} hi={vhi} size={300} /></div>
          <div className="legend-row"><span>{mode === "instant" ? `−${lim.toFixed(0)} µV` : "low"}</span><i style={{ background: cmapGradient("rdbu") }} /><span>{mode === "instant" ? `+${lim.toFixed(0)} µV` : "high"}</span></div>
        </Panel>
        <Panel title="Controls">
          <Seg options={[{ v: "instant" as const, label: "Voltage" }, { v: "delta" as const, label: "δ 1–4" }, { v: "theta" as const, label: "θ 4–8" }, { v: "alpha" as const, label: "α 8–13" }, { v: "beta" as const, label: "β 13–30" }]} value={mode} onChange={setMode} />
          <div className="row-gap">
            <button type="button" className="btn-primary" onClick={() => setPlaying(!playing)}>{playing ? <Pause size={15} /> : <Play size={15} />} {playing ? "Pause" : "Play (½ speed)"}</button>
            <button type="button" className="btn-ghost" onClick={() => { setPlaying(false); setT(facts.peak.t); }}>Jump to the biggest event</button>
          </div>
          <Slider label="Time " value={t} min={0} max={Math.max(0, dur - (mode === "instant" ? 0.01 : 2))} step={0.01} unit=" s" onChange={(v) => { setPlaying(false); setT(v); }} fmt={(v) => v.toFixed(2)} />
          <LinePlot series={filt.map((c, i) => ({ y: c, color: CH_COLORS[i % CH_COLORS.length], width: 0.8, alpha: 0.7 }))} fs={fs} t0={Math.max(0, t - 2)} t1={Math.min(dur, t + 2)} height={150} markers={[{ t, color: "#111827" }]} />
          {canTrap && (
            <label className={`toggle trap ${trap ? "on" : ""}`}><input type="checkbox" checked={trap} onChange={(e) => { setTrap(e.target.checked); if (e.target.checked) ctx.award("trap", 20); }} /> Order trap: use the names in the order of the notebook&apos;s MNE cell</label>
          )}
          {trap && canTrap && <p className="warn"><AlertTriangle size={15} /> Now Fz&apos;s data is drawn at Fp1, Cz&apos;s at Fz, and so on. Same numbers, wrong places: the map is plausible-looking but <b>wrong</b>. Always check that <code>ch_names</code> matches your columns.</p>}
        </Panel>
      </div>
      <Panel title="Snapshots, like the notebook (0, 7, 14, 21 s)">
        <div className="snaps">{snaps.map((s) => <Topomap key={s} names={names} values={filt.map((c) => c[Math.min(c.length - 1, Math.round(s * fs))])} lo={-lim} hi={lim} size={150} label={`${s.toFixed(3)} s`} showNames={false} />)}</div>
      </Panel>
      <Quiz id="q-topo" hint="Does MNE check that your names match your data? Look at the order-trap switch." ctx={ctx} q="What happens if ch_names is in a different order than your data columns?" options={["Values are drawn at the wrong electrode positions, silently", "MNE raises an error", "Nothing, MNE sorts them for you", "Only the colours change"]} correct={0}
        explain="MNE trusts the order you give it. A wrong order still produces a beautiful map, of the wrong data. That's why it's the most dangerous kind of bug." />
      <PyBlock ctx={ctx} id="topo" />
      <CodeBlock title="The notebook version with MNE (runs in Colab or Jupyter)" code={`import mne\nmontage = mne.channels.make_standard_montage("standard_alphabetic")\ninfo = mne.create_info(ch_names=["Fz","Cz","Pz","T3","C3","Fp1","C4","T4"],   # same order as the columns!\n                       sfreq=250., ch_types="eeg")\nevoked = mne.EvokedArray(data_after_band_pass_filter, info)\nevoked.set_montage(montage, on_missing="ignore")\nevoked.plot_topomap(np.arange(0, 28., 7), ch_type="eeg")`} />
      <LectureButton ctx={ctx} t={495} />
    </>
  );
}
function applyFilterSeg(c: Float64Array, i0: number, i1: number) {
  const seg = c.slice(i0, Math.max(i0 + 8, i1)); const m = mean(seg); return Float64Array.from(seg, (v) => v - m);
}

/* 11 --------------------------------------------------------------- case closed */
function FinalSection({ ctx }: { ctx: Ctx }) {
  const weakKey = Object.keys(ctx.missed).sort().join(",");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const qs = useMemo(() => finalQuestions(ctx.missed), [weakKey]);
  const weak = LESSONS.filter((l) => l.ids.some((id) => ctx.missed[id]));
  return (
    <section className="panel fc-panel" id="final-check">
      <div className="panel-head"><h4>Final check</h4><span className="muted small">8 questions · up to {testPoints(0)} points each · one try per round</span></div>
      {weak.length > 0 && <p className="muted small">Includes questions on the topics you found tricky: {weak.map((l) => l.title).join(", ")}.</p>}
      <FinalCheck id="ch0" questions={qs} badge="Chapter 0 complete" isDone={(i) => ctx.earned[FINAL_IDS[i]] !== undefined}
        onAnswer={(i, ok) => { if (ok) ctx.award(FINAL_IDS[i], 10); else ctx.fail(FINAL_IDS[i]); }} reward={(i) => ctx.pointsOf(FINAL_IDS[i]) ?? testPoints(ctx.attempts[FINAL_IDS[i]] ?? 0)} next={{ href: "/academy/body-signals", label: "Next: Body signals in action" }} />
    </section>
  );
}

function Finish({ ctx }: { ctx: Ctx; xp: number; total: number }) {
  const { ds, facts } = ctx;
  const clues = [
    { k: "Electrode offset", v: `up to ${fmt1(Math.max(...facts.dc.map(Math.abs)))} µV of DC offset, removed by the high-pass filter` },
    ...(facts.mains ? [{ k: "Power-line hum", v: `a sharp peak at ${facts.mains} Hz: the mains frequency where it was recorded` }] : []),
    { k: "Muscle noise", v: `strongest on ${ds.names[facts.noisy[0]]} and ${ds.names[facts.noisy[1]]}${facts.noisy.every((i) => /^T/i.test(ds.names[i])) ? ": the temporal electrodes over the jaw muscles (chewing)" : ""}` },
    { k: "Biggest event", v: `${facts.peak.v.toFixed(0)} µV on ${ds.names[facts.peak.ch]} at ${facts.peak.t.toFixed(1)} s` },
    { k: "Best friends", v: `${ds.names[facts.best[0]]} and ${ds.names[facts.best[1]]} move together (r = ${facts.best[2].toFixed(2)})` },
  ];
  return (
    <>
      <GuideSays sceneKey="finish" lines={[
        { text: "**Case closed, detective!** You went from a table of numbers to brain maps, exactly the path of Chapter 0.", mood: "party" },
        { text: "Here's your case file. Every clue was found in the data itself, not made up.", mood: "happy" },
        { text: "One last step: the **final check** below. It always includes the topics you found tricky, and reviews every mistake at the end.", mood: "think" },
      ]} />
      <div className="finish">
        <div className="badge"><Award size={42} /><b>Case closed</b><span>Tests passed in this chapter</span><em>{Object.keys(TOTAL_XP_IDS).filter((id) => ctx.earned[id] !== undefined).length} / {Object.keys(TOTAL_XP_IDS).length}</em></div>
        <Panel title="Case file">
          <ul className="clues">{clues.map((c) => <li key={c.k}><Check size={16} /><b>{c.k}</b><span>{c.v}</span></li>)}</ul>
        </Panel>
      </div>
      <FinalSection ctx={ctx} />
      <div className="grid3">
        <a className="res" href="/academy/signal-processing/Chapter_0-Visualisation.ipynb" download><Download size={18} /><b>The notebook</b><span>Chapter_0-Visualisation.ipynb · run it in Jupyter or Colab</span></a>
        <a className="res" href="/academy/signal-processing/ironbci-8ch-sample.xlsx" download><Download size={18} /><b>The dataset</b><span>dataset.xlsx · 8 channels · 7,120 samples</span></a>
        <button type="button" className="res" onClick={() => ctx.openLecture(0)}><PlayCircle size={18} /><b>The full lecture</b><span>9 minutes, with chapter markers</span></button>
      </div>
      <Panel title="Next in Signal Processing">
        <ol className="roadmap">
          <li className="soon"><b>Chapter 1 · Filters in depth</b><span>FIR vs IIR, notch filters, phase and delay</span></li>
          <li className="soon"><b>Chapter 2 · Frequency analysis</b><span>FFT, Welch, alpha and beta bands, spectrograms</span></li>
          <li className="soon"><b>Chapter 3 · Artifacts and ICA</b><span>Blinks, muscles, bad channels, cleaning</span></li>
          <li className="soon"><b>Chapter 4 · Events and ERPs</b><span>Epochs, averaging, P300</span></li>
        </ol>
        <div className="row-gap"><a className="btn-primary" href="/academy/body-signals">Next: Body signals in action</a><a className="btn-ghost" href="/academy">Back to the Academy</a><button type="button" className="btn-ghost" onClick={ctx.openUpload}><Upload size={14} /> Try it on your own data</button></div>
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ registry */
export type LessonDef = {
  id: string; title: string; sub: string; xp: number; lecture?: number; mins: number;
  goals: string[]; takeaways: string[]; mistake?: string; deeper?: string; ids: string[];
  render: (ctx: Ctx, extra: { xp: number; total: number }) => React.ReactNode;
};
export const FINAL_IDS = Array.from({ length: 8 }, (_, k) => `fc${k}`);
export const LESSONS: LessonDef[] = [
  { id: "brief", title: "Mission briefing", sub: "Meet Octa, pick your data", xp: 0, mins: 2, ids: [],
    goals: ["What an EEG processing pipeline looks like", "Which recording to use: ours or yours"],
    takeaways: ["EEG analysis is a pipeline: **load → convert → filter → look → measure**.", "Everything in this chapter also runs on your own recording."],
    render: (c) => <Briefing ctx={c} /> },
  { id: "wire", title: "Wire up the headset", sub: "Game · the 10-20 system", xp: 80, mins: 4, ids: ["wire"],
    goals: ["Name electrode positions with the 10-20 system", "Know what REF and BIAS are for"],
    takeaways: ["Letters give the region (Fp, F, C, T, P, O); **odd = left, even = right, z = midline**.", "Every channel is measured against **REF**; **BIAS** cancels noise common to all electrodes."],
    mistake: "Swapping two cables. The data looks normal, but every map later puts activity in the wrong place.",
    render: (c) => <Wire ctx={c} /> },
  { id: "table", title: "Open the file", sub: "Samples, channels, time", xp: 20, lecture: 45, mins: 3, ids: ["q-duration"],
    goals: ["Read an EEG file as samples × channels", "Turn sample numbers into seconds"],
    takeaways: ["One row = one sample, one column = one channel.", "**time = sample ÷ sampling rate**, and duration = samples ÷ sampling rate."],
    mistake: "Guessing the sampling rate. Take it from the device settings or the file header.",
    render: (c) => <TableLesson ctx={c} /> },
  { id: "units", title: "Counts to microvolts", sub: "The 24-bit ADC", xp: 20, lecture: 210, mins: 3, ids: ["q-units"],
    goals: ["Convert 24-bit ADC counts to microvolts", "Recognise the electrode DC offset"],
    takeaways: ["The notebook uses **µV = counts × 4.5 ÷ 16,777,215 × 1,000,000** (about 0.27 µV per count).", "The big constant part of each channel is **DC offset** from the electrodes, not brain activity."],
    deeper: "The exact µV per count depends on the ADC's reference voltage and gain. For an ADS1299 it is 2 × Vref ÷ gain ÷ 2²⁴, so check your board's settings before comparing amplitudes between devices.",
    render: (c) => <Units ctx={c} /> },
  { id: "plot", title: "Your first plot", sub: "Drift and spikes", xp: 25, lecture: 90, mins: 4, ids: ["spike"],
    goals: ["Plot a channel against time", "Tell drift and artifacts from brain activity"],
    takeaways: ["**Drift** is slow baseline wandering; an **artifact** is a big, sharp event from eyes, muscles or cables.", "Brain rhythms are small: roughly 10–100 µV."],
    mistake: "Reading a blink or a jaw clench as brain activity.",
    render: (c) => <FirstPlot ctx={c} /> },
  { id: "filter", title: "Band-pass filter", sub: "Time + frequency", xp: 50, lecture: 150, mins: 6, ids: ["mains", "q-filter"],
    goals: ["Design a band-pass filter", "Judge a filter in time and in frequency"],
    takeaways: ["**High-pass** removes drift and DC, **low-pass** removes fast noise, a **notch** removes mains hum.", "**filtfilt** has no time shift (zero phase); `lfilter` is causal and adds a small delay, like a real-time device.", "Always check a filter in both views: the trace and the spectrum."],
    mistake: "Filtering too narrowly. An 8–12 Hz filter turns almost any noise into nice-looking “alpha”.",
    render: (c) => <FilterLab ctx={c} /> },
  { id: "stack", title: "All channels", sub: "Find the muscle noise", xp: 30, lecture: 195, mins: 3, ids: ["noisy"],
    goals: ["Read many channels on one time axis", "Spot muscle (EMG) noise"],
    takeaways: ["Stacking channels on a shared time axis lets you compare them at a glance.", "Fast, fuzzy noise on temporal channels (T3, T4) is usually jaw muscle: **EMG**."],
    render: (c) => <AllChannels ctx={c} /> },
  { id: "heat", title: "Heatmap", sub: "Artifacts as stripes", xp: 25, lecture: 255, mins: 3, ids: ["heat"],
    goals: ["Show all channels as colours", "Choose a sensible colour range"],
    takeaways: ["A vertical stripe means something hit many channels at the same moment: usually an **artifact**.", "Clip the colour range at a percentile so one big event doesn't hide everything else."],
    render: (c) => <HeatLesson ctx={c} /> },
  { id: "land", title: "3D landscape", sub: "Time × channel × µV", xp: 15, lecture: 300, mins: 2, ids: ["spin"],
    goals: ["Read a 3D view of time × channel × amplitude"],
    takeaways: ["3D gives a quick overview of where an event spreads.", "For exact values, a 2D plot or heatmap is clearer."],
    render: (c) => <Land ctx={c} /> },
  { id: "corr", title: "Correlation matrix", sub: "Who moves together", xp: 50, lecture: 360, mins: 4, ids: ["corr", "q-corr"],
    goals: ["Measure how similar two channels are", "Explain why neighbouring channels correlate"],
    takeaways: ["**r = +1** move together, **0** unrelated, **−1** mirror images.", "Nearby electrodes correlate through **volume conduction** and the shared reference."],
    mistake: "Reading scalp correlation as brain areas “talking” to each other. Most of it is shared signal.",
    render: (c) => <Corr ctx={c} /> },
  { id: "topo", title: "Brain maps", sub: "Topomaps, like MNE", xp: 40, lecture: 495, mins: 5, ids: ["trap", "q-topo"],
    goals: ["Draw brain maps from electrode values", "Avoid the channel-order trap"],
    takeaways: ["A **topomap** puts each channel's value on the head and fills the gaps by interpolation.", "With 8 electrodes the map is a rough sketch; more electrodes, finer maps."],
    mistake: "`ch_names` in a different order from the data columns: a believable map of the wrong data, with no error.",
    render: (c) => <Topo ctx={c} /> },
  { id: "finish", title: "Case closed", sub: "Final check and review", xp: 80, mins: 5, ids: FINAL_IDS,
    goals: ["Check what you've learned", "Review anything you missed"], takeaways: [],
    render: (c, e) => <Finish ctx={c} xp={e.xp} total={e.total} /> },
];
export const TOTAL_XP_IDS: Record<string, number> = { wire: 80, "q-duration": 20, "q-units": 20, spike: 25, mains: 30, "q-filter": 20, noisy: 30, heat: 25, spin: 15, corr: 30, "q-corr": 20, trap: 20, "q-topo": 20, ...Object.fromEntries(FINAL_IDS.map((k) => [k, 10])) };

/* ------------------------------------------------------------------ chapter final check */
const FINAL_BANK: CheckQ[] = [
  { tag: "wire", q: "Electrode C3 sits on which side of the head?", o: ["Left: odd numbers are on the left", "Right: odd numbers are on the right", "On the midline", "At the back"], c: 0, e: "In the 10-20 system odd numbers are on the left, even numbers on the right, and z (zero) on the midline." },
  { tag: "table", q: "A file has 5,000 samples recorded at 250 Hz. How long is it?", o: ["20 seconds", "5 seconds", "50 seconds", "1.25 seconds"], c: 0, e: "Duration = samples ÷ sampling rate = 5,000 ÷ 250 = 20 s." },
  { tag: "units", q: "After converting to µV, a channel averages 6,000 µV. What is that mostly?", o: ["DC offset from the electrode contact", "A very strong alpha rhythm", "The heartbeat", "A broken ADC"], c: 0, e: "Brain activity is 10–100 µV. A large constant value is the electrode DC offset, which the high-pass filter removes." },
  { tag: "plot", q: "A sharp 150 µV bump appears only on Fp1 and Fp2. Most likely cause?", o: ["An eye blink", "Alpha rhythm", "Mains hum", "A heartbeat"], c: 0, e: "Fp1 and Fp2 sit just above the eyes. Blinks make large, short deflections there and almost nowhere else." },
  { tag: "filter", q: "You want to remove slow drift but keep brain rhythms. Which filter?", o: ["A high-pass filter around 0.5–1 Hz", "A low-pass filter at 1 Hz", "A notch at 50 Hz", "No filter: drift is brain activity"], c: 0, e: "A high-pass removes everything slower than its cut-off, including drift and DC offset, and keeps the faster rhythms." },
  { tag: "filter", q: "Why use filtfilt instead of lfilter on a recorded file?", o: ["It has no time shift (zero phase)", "It is faster", "It removes more noise", "It works in real time"], c: 0, e: "filtfilt filters forward and backward, cancelling the delay. It needs the whole recording, so it can't run live." },
  { tag: "stack", q: "T3 and T4 are full of fast, fuzzy noise. What is the likely cause?", o: ["Jaw muscles (chewing or clenching)", "Eye blinks", "Deep sleep", "A bad sampling rate"], c: 0, e: "T3 and T4 sit over the temporalis muscles. Muscle activity (EMG) is fast and much larger than EEG." },
  { tag: "heat", q: "In a heatmap, a bright vertical stripe across all channels means…", o: ["Something happened on every channel at the same moment", "One channel is broken", "The colour scale is wrong", "Alpha is strongest"], c: 0, e: "A vertical stripe is one moment in time. Events that hit every channel at once are usually artifacts like blinks or movement." },
  { tag: "corr", q: "Why do neighbouring electrodes usually correlate?", o: ["Signals spread through the head (volume conduction) and they share a reference", "The cables touch each other", "The filter copies signals between channels", "They record the same neuron"], c: 0, e: "Electrical activity spreads through brain, skull and scalp, and every channel shares the same reference electrode." },
  { tag: "topo", q: "Your ch_names list is in a different order than your data columns. What happens?", o: ["MNE draws a believable map of the wrong data, with no error", "MNE raises an error", "MNE sorts the names for you", "Only the colours change"], c: 0, e: "MNE trusts the order you give it. The map looks fine, but every value is drawn at the wrong electrode." },
  { tag: "filter", q: "Your recording from Europe has a thin, tall peak at 50 Hz. Best fix?", o: ["A 50 Hz notch filter (or a low-pass below 50 Hz)", "A 1 Hz high-pass filter", "Converting to microvolts", "Removing the DC offset"], c: 0, e: "That peak is mains hum. A notch removes exactly 50 Hz; a low-pass below 50 Hz removes it along with other fast noise." },
];
/** 8 questions in course order, always including the topics the learner got wrong in the lessons. */
function finalQuestions(missed: Record<string, true>): CheckQ[] {
  const weak = new Set(LESSONS.filter((l) => l.ids.some((id) => missed[id])).map((l) => l.id));
  const first = FINAL_BANK.filter((q) => weak.has(q.tag ?? "")), rest = FINAL_BANK.filter((q) => !weak.has(q.tag ?? ""));
  const pick = [...first, ...rest].slice(0, 8);
  return FINAL_BANK.filter((q) => pick.includes(q));
}


/* ------------------------------------------------------------------ facts from the data */
export function computeFacts(ds: Dataset, filt: Float64Array[]): Facts {
  const fs = ds.fs, n = filt[0].length, duration = n / fs;
  const rs = filt.map((c) => robustStd(c));
  const order = rs.map((v, i) => [v, i] as const).sort((a, b) => b[0] - a[0]);
  const noisy: [number, number] = [order[0][1], order[Math.min(1, order.length - 1)][1]];
  // power-line detection on high-passed raw data
  let mains: 0 | 50 | 60 = 0;
  if (fs > 130) {
    const hp = ds.uv.map((c) => applyFilter(c, fs, { hp: 1, lp: 0, hpOrder: 3, lpOrder: 1, notch: 0, zeroPhaseLp: true }));
    const score = (f0: number) => {
      let r = 0;
      for (const c of hp) {
        const { f, p } = welch(c, fs, 1024);
        const at = (lo: number, hi: number) => { let s = 0, k = 0; f.forEach((x, i) => { if (x >= lo && x <= hi) { s += p[i]; k++; } }); return s / Math.max(1, k); };
        r = Math.max(r, at(f0 - 1, f0 + 1) / Math.max(1e-12, (at(f0 - 6, f0 - 3) + at(f0 + 3, f0 + 6)) / 2));
      }
      return r;
    };
    const s50 = score(50), s60 = fs > 150 ? score(60) : 0;
    if (Math.max(s50, s60) > 4) mains = s50 >= s60 ? 50 : 60;
  }
  const C = filt.length, corr = Array.from({ length: C }, () => new Array(C).fill(1));
  let best: [number, number, number] = [0, Math.min(1, C - 1), -2], worst: [number, number, number] = [0, Math.min(1, C - 1), 2];
  for (let i = 0; i < C; i++) for (let j = i + 1; j < C; j++) {
    const r = pearson(filt[i], filt[j]); corr[i][j] = corr[j][i] = r;
    if (r > best[2]) best = [i, j, r]; if (r < worst[2]) worst = [i, j, r];
  }
  let peak = { ch: 0, t: 0, v: 0 };
  const skip = Math.min(Math.floor(n / 10), fs);
  filt.forEach((c, ch) => { for (let i = skip; i < n - skip; i++) if (Math.abs(c[i]) > Math.abs(peak.v)) peak = { ch, t: i / fs, v: c[i] }; });
  return { duration, noisy, mains, best, worst, peak, dc: ds.uv.map((c) => mean(c)), corr };
}
