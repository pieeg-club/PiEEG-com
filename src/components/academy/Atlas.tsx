"use client";

import Link from "next/link";
import { chapter } from "./syllabus";
import { EXCERPT } from "./traceData";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Clock3, Layers, AudioLines } from "lucide-react";

const planes = ["oblique", "lateral", "superior"] as const;

export function Cortex() {
  const [plane, set] = useState(0);
  return (
    <figure className="atlas">
      <div className="atlas-sheet">
        <svg viewBox="0 0 520 420" aria-hidden="true">
          <g fill="none" stroke="currentColor">
            <circle cx="260" cy="210" r="186" opacity=".42" strokeDasharray="1 5" />
            <circle cx="260" cy="210" r="167" opacity=".25" />
            <path opacity=".5" d="M260 4V416 M8 210H512" strokeDasharray="2 7" />
            <path d="M251 24h18m-9-9v18M251 396h18m-9-9v18M65 210h18m-9-9v18M437 210h18m-9-9v18" />
            {Array.from({ length: 72 }, (_, i) => (
              <path
                key={i}
                transform={`rotate(${i * 5} 260 210)`}
                opacity={i % 9 ? 0.42 : 0.8}
                d={i % 9 ? "M260 20v4" : "M260 15v9"}
              />
            ))}
          </g>
        </svg>
        {/* Rendered directly from both hemispheres of the fsaverage5 pial surface. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          width="1536"
          height="1180"
          src={`/academy/atlas/${planes[plane]}.webp`}
          alt={`Cortical surface template, ${planes[plane]} view`}
        />
      </div>
      <figcaption>
        <button aria-label="Previous anatomical view" type="button" onClick={() => set((plane + 2) % 3)}>
          <ChevronLeft size={15} />
        </button>
        <span aria-live="polite">{planes[plane]} view</span>
        <button aria-label="Next anatomical view" type="button" onClick={() => set((plane + 1) % 3)}>
          <ChevronRight size={15} />
        </button>
      </figcaption>
    </figure>
  );
}


export function Start({ overview = false }: { overview?: boolean }) {
  const [resume, setResume] = useState(0);
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("pieeg-academy-sp-ch0") || "{}");
      if (Number.isInteger(s.idx) && s.idx > 0 && s.idx < 12) setResume(s.idx);
    } catch {}
  }, []);
  return (
    <Link className="btn-primary" href={chapter}>
      {resume
        ? "Resume lesson " + String(resume + 1).padStart(2, "0")
        : overview
          ? "Start chapter 0"
          : "Start EEG course"}{" "}
      <ArrowRight size={17} />
    </Link>
  );
}

export function TracePlate({ body = false, large = false }: { body?: boolean; large?: boolean }) {
  const labels = body
    ? ["ECG", "EMG", "EEG"]
    : large
      ? ["Fz", "Cz", "Pz", "T3", "C3", "Fp1", "C4", "T4"]
      : ["Fz", "Cz", "C3", "C4"];
  const height = large ? 314 : 148,
    w = 584,
    dx = 52;
  const rows = labels.map((n, k) => {
    let seed = 73 + k * 101;
    const noise = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296 - 0.5;
    };
    const bump = (t: number, width: number) => Math.exp(-((t / width) ** 2));
    const values = body ? null : EXCERPT[n].split(",").map(Number);
    const path = Array.from({ length: 940 }, (_, i) => {
      const t = i / 939,
        x = dx + (w - dx) * t,
        y = (height * (k + 0.5)) / labels.length,
        ang = 6.283 * t,
        beat = (t * 4.5 + 0.16) % 1;
      const m =
        3 * Math.sin(ang * 17 + k) +
        2.3 * Math.cos(ang * 9 - k) +
        2 * Math.sin(ang * 6.2 + k * 2) +
        2 * Math.cos(ang * 29 + 3 * k) +
        1.5 * Math.sin(ang * 42 + k * 0.5);
      let val = m * (0.7 + 0.36 * Math.sin(ang * 3 + k)) + noise() * 6 + Math.sin(t * 1193 + k) * 1.15;
      if (body && k === 0)
        val =
          3 * bump(beat - 0.18, 0.04) -
          4 * bump(beat - 0.31, 0.024) +
          19 * bump(beat - 0.34, 0.013) -
          8 * bump(beat - 0.37, 0.018) +
          5 * bump(beat - 0.61, 0.07) +
          noise() * 1.4;
      if (body && k === 1) val = (3 + 32 * bump(t - 0.34, 0.08) + 19 * bump(t - 0.7, 0.12)) * noise() + m * 0.3;
      if (values) val = values[i] * 0.145;
      return (i ? "L" : "M") + x.toFixed(1) + " " + (y - val).toFixed(1);
    }).join("");
    return (
      <g key={n}>
        <text x="15" y={(height * (k + 0.5)) / labels.length + 4}>
          {n}
        </text>
        <path d={path} stroke="currentColor" strokeWidth="1.15" fill="none" opacity={k === 0 ? 1 : 0.85} />
      </g>
    );
  });
  return (
    <div className={`plate ${body ? "coral" : ""} ${large ? "tall" : ""}`} aria-hidden="true">
      <svg viewBox={`0 0 584 ${height}`}>
        {rows}
        <path d={`M358 0v${height}`} stroke="currentColor" strokeOpacity=".45" strokeDasharray="3 4" />
      </svg>
    </div>
  );
}

export function CourseCard({ body = false }: { body?: boolean }) {
  return (
    <Link href={body ? "/academy/body-signals" : "/academy/signal-processing"} className="course-card">
      <TracePlate body={body} />
      <div className="card-info">
        <div className="card-top">
          <span className="overline">{body ? "02 / Simulation" : "01 / Recorded EEG"}</span>
          <ArrowRight size={20} />
        </div>
        <h3>{body ? "ECG, EMG & EEG" : "EEG signal processing"}</h3>
        <p>
          {body
            ? "Estimate heart rate, control a virtual gripper and compare EEG rhythms across 15 simulated conditions."
            : "Convert raw samples to microvolts, filter noise and compare channels on an eight-channel IronBCI recording."}
        </p>
        <div className="course-meta">
          <span>
            <Clock3 size={15} />
            {body ? "15 min" : "44 min"}
          </span>
          <span>
            {body ? <AudioLines size={15} /> : <Layers size={15} />}
            {body ? "3 simulations" : "12 lessons"}
          </span>
          <span>{body ? "Python scripts" : "Video & Python"}</span>
        </div>
      </div>
    </Link>
  );
}
