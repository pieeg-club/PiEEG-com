"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, ClipboardCheck } from "lucide-react";

const CHECKPOINTS: { title: string; text: string; href?: string }[] = [
  {
    title: "Dry Ag/AgCl electrodes",
    text: "I will use standard dry silver/silver chloride electrodes with replaceable holders.",
    href: "#dry-electrodes",
  },
  {
    title: "8–32 electrode positions",
    text: "I have planned a scalable layout for 8 to 32 electrodes using 10–20 and extended positions.",
    href: "#neuroscience-guide",
  },
  {
    title: "Reference and bias",
    text: "I have allowed for separate reference and bias connections.",
    href: "#dry-electrodes",
  },
  {
    title: "BCI selection",
    text: "I have selected at least two different BCI boards to demonstrate compatibility.",
    href: "#modular-bci",
  },
  {
    title: "Universal mounting",
    text: "I will keep the main headset unchanged and swap only the BCI enclosure or adapter.",
    href: "#modular-bci",
  },
  {
    title: "Electronics clearance",
    text: "I will check board dimensions, battery, connectors, insulation and cable clearance.",
    href: "#modular-bci",
  },
  {
    title: "Snap cables",
    text: "I will allow detachable snap leads, cable routing and strain relief.",
    href: "#snap-cables",
  },
  {
    title: "Comfort and fit",
    text: "I will design for 52–62 cm head circumference, gentle contact pressure and balanced weight.",
    href: "#neuroscience-guide",
  },
  {
    title: "3D printing",
    text: "I will plan printable parts, straightforward assembly and a real printed prototype.",
  },
  {
    title: "Style and documentation",
    text: "I will aim for a wearable, fashionable design and provide open design files and assembly instructions.",
  },
];

export function MakerChecklist() {
  const [checked, setChecked] = useState<boolean[]>(() =>
    CHECKPOINTS.map(() => false),
  );
  const [name, setName] = useState("");
  const [confirmed, setConfirmed] = useState("");

  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / CHECKPOINTS.length) * 100);
  const ready = count === CHECKPOINTS.length && name.trim().length > 0;

  const toggle = (i: number) => {
    setChecked((prev) => prev.map((v, j) => (j === i ? !v : v)));
    setConfirmed("");
  };

  return (
    <section
      id="maker-checklist"
      className="py-14 border-b border-zinc-200 dark:border-zinc-800 bg-linear-to-br from-cyan-50/70 via-white to-white dark:from-cyan-950/20 dark:via-zinc-950 dark:to-zinc-950"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Maker Pre-Flight · Before You Start</span>
          </div>
          <h2 className="title-section mb-2">Ready to design your headset?</h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            Review these ten design checkpoints before opening your CAD
            software. Tick each item to confirm your design plan.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (ready) setConfirmed(name.trim());
          }}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-4 sm:p-6 shadow-sm"
        >
          <div className="flex items-center justify-between text-sm font-bold text-cyan-700 dark:text-cyan-400">
            <span>
              {count} of {CHECKPOINTS.length} confirmed
            </span>
            <span className="font-mono">{pct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden mt-2.5 mb-5">
            <div
              className="h-full rounded-full bg-linear-to-r from-cyan-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="grid gap-2.5 md:grid-cols-2">
            {CHECKPOINTS.map((c, i) => (
              <div
                key={c.title}
                className={`flex items-start gap-2 rounded-xl border p-3.5 transition-colors ${
                  checked[i]
                    ? "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30"
                    : "border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-900/60"
                }`}
              >
                <label className="flex flex-1 gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked[i]}
                    onChange={() => toggle(i)}
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-cyan-600"
                  />
                  <span>
                    <strong className="block text-sm">{c.title}</strong>
                    <span className="block text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
                      {c.text}
                    </span>
                  </span>
                </label>
                {c.href && (
                  <a
                    href={c.href}
                    className="text-[11px] font-semibold whitespace-nowrap text-cyan-600 dark:text-cyan-400 hover:underline"
                  >
                    Guide ↗
                  </a>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3.5 mt-6 mb-3">
            <label htmlFor="ready-name" className="min-w-[180px]">
              <strong className="block text-sm">Maker name / signature</strong>
              <span className="block text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                Type your name to confirm your design plan.
              </span>
            </label>
            <input
              id="ready-name"
              type="text"
              autoComplete="name"
              maxLength={100}
              placeholder="Your name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setConfirmed("");
              }}
              className="flex-1 min-w-[160px] px-3 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={!ready}
              className="px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-cyan-600"
            >
              Confirm readiness
            </button>
          </div>

          <p
            role="status"
            aria-live="polite"
            className={`rounded-lg px-3.5 py-3 text-sm ${
              confirmed
                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-bold"
                : "bg-zinc-100 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            {confirmed ? (
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Yes, you are ready! {confirmed}, your design plan is confirmed.
              </span>
            ) : ready ? (
              "All checkpoints confirmed. Sign off to start designing."
            ) : (
              "Complete all checkpoints and enter your name to continue."
            )}
          </p>

          {confirmed && (
            <a
              href="#modular-bci"
              className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
            >
              Explore BCI mounting <ArrowRight className="w-3.5 h-3.5" />
            </a>
          )}

          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-500">
            Personal planning checklist only. This is not an official contest
            submission or approval.
          </p>
        </form>
      </div>
    </section>
  );
}
