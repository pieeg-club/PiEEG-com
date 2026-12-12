import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ArrowRight, HeartPulse, Brain, BrainCircuit, Cpu, Database, ExternalLink, Gamepad2, GraduationCap, Hand, NotebookPen, PlayCircle, School, Sparkles, Upload, Waves, BookOpen } from "lucide-react";
import { Octa } from "@/components/academy/Guide";
import { AcademyGate } from "@/components/academy/Onboarding";
import { RatingBoard } from "@/components/academy/Rating";
import "@/components/academy/academy.css";

const TITLE = "PiEEG Academy | Interactive EEG & BCI courses";
const DESC = "Learn EEG signal processing by doing: an interactive course with a guide, games, real IronBCI recordings or your own data, the Python notebook and video lectures.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/academy" },
  openGraph: { title: TITLE, description: DESC, images: [{ url: "/academy/signal-processing/chapter-0-lecture-poster.jpg", width: 1280, height: 696, alt: "PiEEG Academy lecture" }] },
};

const TRACKS = [
  { href: "/academy/signal-processing", title: "Signal Processing with EEG", desc: "From a raw file to brain maps. Load data, convert units, design filters, find artifacts, correlations and topomaps, all on real EEG in your browser.", Icon: Waves, color: "linear-gradient(135deg,#7c3aed,#06b6d4)", tags: ["Chapter 0 open", "Python notebook", "Video lecture", "Your own data"], open: true },
  { href: "/academy/body-signals", title: "Body signals in action", desc: "Heart, muscles and brain in one lesson: ECG to heart rate, EMG to a robot gripper, EEG rhythms to focus and BCI commands, with the Python for every graph.", Icon: HeartPulse, color: "linear-gradient(135deg,#ef4444,#f59e0b 50%,#06b6d4)", tags: ["ECG · EMG · EEG", "Python scripts", "Final quiz"], open: true },
  { title: "Neuroscience for builders", desc: "Where EEG comes from, what alpha, beta and theta rhythms mean, and what a scalp electrode can and cannot see.", Icon: Brain, color: "linear-gradient(135deg,#ec4899,#8b5cf6)", tags: ["Rhythms", "10-20 system", "ERPs"] },
  { title: "Machine learning for BCI", desc: "Features, classifiers and cross-validation for motor imagery, SSVEP and attention, trained on open PiEEG datasets.", Icon: BrainCircuit, color: "linear-gradient(135deg,#0ea5e9,#22c55e)", tags: ["scikit-learn", "CSP", "Kaggle"] },
  { title: "EMG & gestures", desc: "Muscle signals, envelopes and gesture recognition with Aura and IronBCI, from one forearm to a VR controller.", Icon: Hand, color: "linear-gradient(135deg,#f59e0b,#ef4444)", tags: ["Aura", "Envelopes", "Real-time"] },
  { title: "Build your own BCI hardware", desc: "ADCs, reference and bias, noise, isolation and safety. Read a schematic and bring up a board like IronBCI.", Icon: Cpu, color: "linear-gradient(135deg,#14b8a6,#3b82f6)", tags: ["ADS1299", "PCB", "Safety"] },
  { title: "Real-time BCI apps", desc: "Stream, filter and react in milliseconds. Build neurofeedback, games and controls with the PiEEG SDKs.", Icon: Activity, color: "linear-gradient(135deg,#8b5cf6,#f43f5e)", tags: ["Streaming", "Neurofeedback", "SDK"] },
];

const MORE = [
  { href: "https://1020.pieeg.com", title: "1020 Academy", desc: "Electrode placement and montages with live data", Icon: School },
  { href: "https://cloud.pieeg.com/experiences/signal-lab", title: "Signal Lab", desc: "FFT, notch and band-pass on a live stream", Icon: GraduationCap },
  { href: "/tutorials", title: "Tutorials", desc: "Step-by-step hardware and software setup", Icon: BookOpen, internal: true },
  { href: "https://www.kaggle.com/pieegbiolabplatform/code", title: "Kaggle datasets", desc: "Open EEG and EMG recordings and notebooks", Icon: Database },
];

export default function AcademyPage() {
  return (
    <AcademyGate>
    <main className="flex-1 acad-land">
      <section className="land-hero">
        <div>
          <span className="land-kicker"><Sparkles size={14} /> PiEEG Academy</span>
          <h1>Learn brain signals <span>by playing with them</span></h1>
          <p>Interactive courses on EEG and BCI. A guide walks you through every step, you wire up a virtual headset, and every chart runs on a real recording. Bring your own data whenever you like.</p>
          <div className="land-cta">
            <Link className="btn-primary" href="/academy/signal-processing/chapter-0">Start Chapter 0 <ArrowRight size={16} /></Link>
            <Link className="btn-ghost" href="/academy/signal-processing">Course overview</Link>
            <a className="btn-ghost" href="#rating">See the rating</a>
          </div>
          <div className="land-stats">
            <div><b>12</b><span>interactive lessons</span></div>
            <div><b>9 min</b><span>video lecture</span></div>
            <div><b>8 ch</b><span>real IronBCI EEG</span></div>
            <div><b>0</b><span>installs needed</span></div>
          </div>
        </div>
        <div className="land-stage" aria-hidden="true">
          <div className="land-orbit">
            <svg viewBox="0 0 420 420">
              <defs>
                <linearGradient id="lg-ring" x1="0" x2="1"><stop offset="0" stopColor="#7c3aed" /><stop offset="1" stopColor="#06b6d4" /></linearGradient>
              </defs>
              <g className="ring">
                <circle cx="210" cy="210" r="190" fill="none" stroke="url(#lg-ring)" strokeOpacity=".35" strokeDasharray="2 10" strokeWidth="2" />
                {["Fp1", "Fz", "Cz", "Pz", "C3", "C4", "T3", "T4"].map((n, i) => {
                  const a = (i / 8) * Math.PI * 2;
                  const x = Math.round((210 + 190 * Math.cos(a)) * 100) / 100, y = Math.round((210 + 190 * Math.sin(a)) * 100) / 100;
                  return <g key={n}><circle cx={x} cy={y} r="17" fill="#7c3aed" fillOpacity=".14" stroke="#7c3aed" strokeOpacity=".6" /><text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#7c3aed">{n}</text></g>;
                })}
              </g>
              <g className="ring r2">
                <circle cx="210" cy="210" r="140" fill="none" stroke="#06b6d4" strokeOpacity=".3" strokeWidth="1.5" />
                <path d="M100 210 q 12 -30 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0" fill="none" stroke="#06b6d4" strokeOpacity=".5" strokeWidth="2" transform="rotate(-20 210 210) translate(0 -150)" />
              </g>
            </svg>
          </div>
          <div className="land-float"><Octa mood="happy" size={210} /></div>
          <div className="land-bubble">Hi, I&apos;m <b>Octa</b>. Eight arms, eight channels. Let&apos;s decode some brain waves!</div>
        </div>
      </section>

      <section className="land-sec">
        <div className="land-sec-head">
          <div><h2>Courses</h2><p className="muted">One open now, more on the way. Each course is a series of short, hands-on chapters.</p></div>
        </div>
        <div className="tracks">
          {TRACKS.map((t) => {
            const body = (
              <>
                <span className={`track-badge ${t.open ? "open" : "soon"}`}>{t.open ? "Open" : "Coming soon"}</span>
                <span className="track-ico" style={{ background: t.color }}><t.Icon size={24} /></span>
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
                <div className="track-tags">{t.tags.map((g) => <span key={g}>{g}</span>)}</div>
                {t.open && <span className="track-go">Start learning <ArrowRight size={16} /></span>}
              </>
            );
            return t.open && t.href
              ? <Link key={t.title} href={t.href} className={`track ${t.href.includes("signal-processing") ? "featured" : ""}`}>{body}</Link>
              : <div key={t.title} className="track soon">{body}</div>;
          })}
        </div>
      </section>

      <section className="land-sec" id="rating">
        <div className="land-sec-head"><div><h2>Rating</h2><p className="muted">Pass tests, get them right the first time, finish lessons in good time, and climb the table.</p></div></div>
        <RatingBoard />
      </section>

      <section className="land-sec">
        <h2>How it works</h2>
        <p>Every chapter mixes story, play and real code, so the ideas stick.</p>
        <div className="how" style={{ marginTop: 18 }}>
          <div><Sparkles size={22} /><b>A guide tells the story</b><span>Octa explains each idea in plain words, with an optional voice, and gives you a mission.</span></div>
          <div><Gamepad2 size={22} /><b>Play before you code</b><span>Wire up a virtual headset on the 10-20 system, then hunt artifacts and peaks for XP.</span></div>
          <div><Upload size={22} /><b>Your data or ours</b><span>Use a real IronBCI recording, or drop in your own CSV or Excel file. It never leaves your browser.</span></div>
          <div><NotebookPen size={22} /><b>The real Python</b><span>Every lesson shows the matching notebook code, and you can download the notebook to run it yourself.</span></div>
          <div><PlayCircle size={22} /><b>Video lecture</b><span>Jump to the exact minute of the lecture that covers the lesson you&apos;re on.</span></div>
        </div>
      </section>

      <section className="land-sec">
        <h2>More ways to learn</h2>
        <p>Other PiEEG tools for learning with live data.</p>
        <div className="more" style={{ marginTop: 18 }}>
          {MORE.map((m) => m.internal
            ? <Link key={m.title} href={m.href}><m.Icon size={20} /><div><b>{m.title}</b><span>{m.desc}</span></div></Link>
            : <a key={m.title} href={m.href} target="_blank" rel="noopener noreferrer"><m.Icon size={20} /><div><b>{m.title} <ExternalLink size={12} style={{ display: "inline" }} /></b><span>{m.desc}</span></div></a>)}
        </div>
      </section>
    </main>
    </AcademyGate>
  );
}
