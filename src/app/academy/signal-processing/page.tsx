import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download, FileSpreadsheet, NotebookPen, Upload, Clock, Gamepad2 } from "lucide-react";
import { LecturePlayer } from "@/components/academy/Lecture";
import { Octa } from "@/components/academy/Guide";
import { AcademyGate } from "@/components/academy/Onboarding";
import "@/components/academy/academy.css";

const TITLE = "Signal Processing with EEG | PiEEG Academy";
const DESC = "An interactive EEG signal-processing course: load a real IronBCI recording, convert ADC counts to microvolts, design band-pass filters, read heatmaps, correlations and topomaps.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/academy/signal-processing" },
  openGraph: { title: TITLE, description: DESC, images: [{ url: "/academy/signal-processing/chapter-0-lecture-poster.jpg", width: 1280, height: 696, alt: "Chapter 0 lecture" }] },
};

const CHAPTERS = [
  { n: 0, title: "See your EEG: visualisation", desc: "Open a recording, convert units, filter, and draw heatmaps, a 3D landscape, a correlation matrix and topomaps.", lessons: ["Electrode game", "Data table", "Counts → µV", "First plot", "Band-pass lab", "All channels", "Heatmap", "3D", "Correlation", "Topomaps"], href: "/academy/signal-processing/chapter-0" },
  { n: 1, title: "Filters in depth", desc: "FIR and IIR, notch filters, phase, delay and what filtering does to your signal's shape.", lessons: [] },
  { n: 2, title: "Frequency analysis", desc: "FFT, Welch, spectrograms, and the classic EEG bands: delta, theta, alpha, beta.", lessons: [] },
  { n: 3, title: "Artifacts and cleaning", desc: "Blinks, muscles and bad channels. Rejection, regression and ICA.", lessons: [] },
  { n: 4, title: "Events and ERPs", desc: "Markers, epochs, averaging and the P300.", lessons: [] },
  { n: 5, title: "Features for BCI", desc: "Band power, CSP and getting data ready for machine learning.", lessons: [] },
];

export default function SignalProcessingCourse() {
  return (
    <AcademyGate>
    <main className="flex-1 acad-land">
      <section className="land-hero">
        <div>
          <div className="crumbs muted small"><Link href="/academy">Academy</Link> › Signal Processing</div>
          <span className="land-kicker" style={{ marginTop: 12 }}>Course · beginner friendly</span>
          <h1>Signal Processing <span>with EEG</span></h1>
          <p>Learn the full path from a raw EEG file to brain maps, on a real 8-channel IronBCI recording or on your own data. Each chapter has a guide, games and challenges, the Python code and a video lecture.</p>
          <div className="land-cta">
            <Link className="btn-primary" href="/academy/signal-processing/chapter-0">Start Chapter 0 <ArrowRight size={16} /></Link>
            <a className="btn-ghost" href="/academy/signal-processing/Chapter_0-Visualisation.ipynb" download><NotebookPen size={16} /> Notebook</a>
            <a className="btn-ghost" href="/academy/signal-processing/ironbci-8ch-sample.xlsx" download><FileSpreadsheet size={16} /> Dataset</a>
          </div>
          <div className="land-stats">
            <div><b><Clock size={18} style={{ display: "inline", verticalAlign: -2 }} /> 45 min</b><span>Chapter 0, at your pace</span></div>
            <div><b><Gamepad2 size={18} style={{ display: "inline", verticalAlign: -2 }} /> 9</b><span>challenges and quizzes</span></div>
            <div><b><Upload size={18} style={{ display: "inline", verticalAlign: -2 }} /> CSV / XLSX</b><span>bring your own EEG</span></div>
          </div>
        </div>
        <div className="land-stage"><div className="land-float"><Octa mood="wow" size={200} /></div><div className="land-bubble">Chapter 0 is a detective case. The recording hides three clues. Can you find them?</div></div>
      </section>

      <section className="land-sec">
        <h2>Chapters</h2>
        <p>Start with Chapter 0. New chapters are added to this page as they are released.</p>
        <div className="chapters" style={{ marginTop: 18 }}>
          {CHAPTERS.map((c) => {
            const inner = (
              <>
                <span className="n">{c.n}</span>
                <div>
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                  {c.lessons.length > 0 && <div className="lessons">{c.lessons.map((l) => <span key={l}>{l}</span>)}</div>}
                </div>
                {c.href ? <span className="btn-primary">Start <ArrowRight size={16} /></span> : <span className="track-badge soon" style={{ position: "static" }}>Coming soon</span>}
              </>
            );
            return c.href ? <Link key={c.n} href={c.href} className="chapter-row">{inner}</Link> : <div key={c.n} className="chapter-row soon">{inner}</div>;
          })}
        </div>
      </section>

      <section className="land-sec">
        <h2>Chapter 0 lecture</h2>
        <p>The full screencast of the notebook, with chapter markers. Click a topic to jump there.</p>
        <div className="panel" style={{ marginTop: 18 }}><LecturePlayer /></div>
      </section>

      <section className="land-sec">
        <h2>Course materials</h2>
        <div className="grid3" style={{ marginTop: 18 }}>
          <a className="res" href="/academy/signal-processing/Chapter_0-Visualisation.ipynb" download><Download size={18} /><b>Chapter_0-Visualisation.ipynb</b><span>Jupyter or Google Colab · pandas, SciPy, Matplotlib, MNE</span></a>
          <a className="res" href="/academy/signal-processing/ironbci-8ch-sample.xlsx" download><Download size={18} /><b>dataset.xlsx</b><span>IronBCI · 8 channels · 250 Hz · 7,120 samples (ADC counts)</span></a>
          <a className="res" href="/academy/signal-processing/ironbci-8ch-sample.csv" download><Download size={18} /><b>dataset.csv</b><span>Same data as CSV: a template for uploading your own</span></a>
        </div>
      </section>
    </main>
    </AcademyGate>
  );
}
