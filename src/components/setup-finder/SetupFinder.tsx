"use client";

/**
 * Setup Finder: the store's "which hardware do I need?" helper, next to "The Flagships".
 *
 * Collapsed it is a slim bar with a live signal and a text box ("control a robot arm with my muscles").
 * Typing, pressing Enter or clicking expands it into a full-width panel:
 *   1. signal or goal (or the sentence they typed)  2. platform  3. channels  4. where it's used  5. experience
 * A live match on the right updates with every answer; the last screen is the recommendation:
 * top pick, what completes the setup (cap, EMG kit, case) with a total, and two alternatives.
 *
 * Root is `display: contents` so the bar sits in the heading row and the panel wraps to a full-width line.
 * Scoring lives in ./finder-logic.ts; product data (names, images, prices, links) comes from the store catalog.
 */

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, ChevronUp, RotateCcw, Sparkles, TriangleAlert, Wand2 } from "lucide-react";
import { getStoreProduct, getStoreProductPriceDisplay, type StoreProduct } from "@/lib/store-catalog";
import { formatUsd } from "@/lib/elecrow-catalog";
import {
  CHANNEL_STOPS,
  EMPTY,
  GOALS,
  LEVELS,
  MOBILITY,
  PLATFORMS,
  PROFILES,
  SIGNALS,
  addOnsFor,
  answeredCount,
  parseIntent,
  rank,
  type Answers,
  type Signal,
} from "./finder-logic";
import { BANNER_SIGNALS, SIGNAL_COLORS, bannerIndex, paint, paintBanner } from "./signal-scope";
import SetupDemo from "./SetupDemo";
import "./setup-finder.css";

const EXAMPLES = [
  "control a robot arm with my muscles",
  "meditation feedback at home",
  "a 32-channel lab study",
  "my first EEG project on Arduino",
  "VR avatar that copies my face",
  "heart rate during football training",
];

const STEPS = ["Goal", "Platform", "Channels", "Use", "Experience"] as const;

const AVAILABLE: Record<string, boolean> = Object.fromEntries(
  Object.keys(PROFILES).map((slug) => [slug, getStoreProduct(slug)?.availability === "InStock"])
);

// ─── live canvas ─────────────────────────────────────────────────────────────
function Scope({ signals, className, grid, line }: { signals: Signal[]; className?: string; grid?: boolean; line?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sigRef = useRef(signals);
  useEffect(() => {
    sigRef.current = signals;
  }, [signals]);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, w = 0, h = 0;
    const fit = () => {
      const r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    fit();
    const t0 = performance.now();
    const loop = (now: number) => {
      if (w && h) paint(ctx, w, h, sigRef.current, still ? 4 : (now - t0) / 1000 + 4, { grid, line });
      if (!still) raf = requestAnimationFrame(loop);
    };
    // "reduce motion": still frames on a slow timer, so resizes and new signals still show
    const slow = still ? setInterval(() => loop(performance.now()), 300) : 0;
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      if (slow) clearInterval(slow);
      ro.disconnect();
    };
  }, [grid, line]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

// ─── banner trace: brain → muscle → heart, slow motion ─────────────────────
const BANNER_SPEED = 0.45; // < 1 = slower than real time
function BannerWave() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [k, setK] = useState(0);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, w = 0, h = 0, last = -1;
    const fit = () => {
      const r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    fit();
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = still ? 1.6 : ((now - t0) / 1000) * BANNER_SPEED + 1.2;
      if (w && h) paintBanner(ctx, w, h, t);
      const i = bannerIndex(t);
      if (i !== last) {
        last = i;
        setK(i);
      }
      if (!still) raf = requestAnimationFrame(loop);
    };
    const slow = still ? setInterval(() => loop(performance.now()), 300) : 0;
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      if (slow) clearInterval(slow);
      ro.disconnect();
    };
  }, []);
  const s = BANNER_SIGNALS[k];
  return (
    <div className="sf-bar-wave" aria-hidden="true">
      <canvas ref={ref} />
      <span style={{ color: SIGNAL_COLORS[s.id] }}>{s.label}</span>
    </div>
  );
}

// ─── head with electrodes ────────────────────────────────────────────────────
// Sunflower layout: n points spread evenly over the scalp, so 8 looks like 8 around the head, not a cluster.
const spread = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const r = 76 * Math.sqrt((i + 0.5) / n), a = i * 2.39996 - Math.PI / 2;
    return [100 + r * Math.cos(a), 106 + r * Math.sin(a)] as const;
  });
const GRID = spread(128);
function Head({ n }: { n: number }) {
  const lit = useMemo(() => spread(n), [n]);
  const r = n > 32 ? 3.4 : n > 8 ? 5.2 : 6.5;
  return (
    <svg viewBox="0 0 200 214" className="sf-head" aria-label={`${n} electrode${n > 1 ? "s" : ""}`}>
      <path d="M92 18 L100 4 L108 18" className="sf-head-nose" />
      <ellipse cx="14" cy="106" rx="8" ry="18" className="sf-head-ear" />
      <ellipse cx="186" cy="106" rx="8" ry="18" className="sf-head-ear" />
      <circle cx="100" cy="106" r="88" className="sf-head-skull" />
      {GRID.map(([x, y], i) => (
        <circle key={`g${i}`} cx={x} cy={y} r={2} className="sf-dot" />
      ))}
      <g key={n} className="sf-dots-on">
        {lit.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={r} className="sf-dot on" style={{ animationDelay: `${Math.min(i, 48) * 10}ms` }} />
        ))}
      </g>
    </svg>
  );
}

// ─── small building blocks ───────────────────────────────────────────────────
function Choice({ on, onClick, title, hint, lead }: { on: boolean; onClick: () => void; title: string; hint?: string; lead?: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`sf-choice${on ? " on" : ""}`}>
      {lead && <span className="sf-choice-lead">{lead}</span>}
      <span className="sf-choice-t">
        <b>{title}</b>
        {hint && <span>{hint}</span>}
      </span>
      <span className="sf-choice-tick">{on && <Check className="w-3.5 h-3.5" />}</span>
    </button>
  );
}

function Ring({ pct, size = 64 }: { pct: number; size?: number }) {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="sf-ring" aria-label={`${pct}% match`}>
      <circle cx={size / 2} cy={size / 2} r={r} className="sf-ring-bg" />
      <circle cx={size / 2} cy={size / 2} r={r} className="sf-ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
      <text x="50%" y="52%" dominantBaseline="middle" textAnchor="middle">
        {pct}%
      </text>
    </svg>
  );
}

function statusOf(p: StoreProduct): string | null {
  if (p.availability === "ComingSoon") return "Coming soon";
  if (p.availability === "Kickstarter") return "On Kickstarter";
  if (p.availability === "PreOrder") return "Pre-order";
  return null;
}

// ─── main ────────────────────────────────────────────────────────────────────
export default function SetupFinder() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0); // 0..4 questions, 5 = result
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [text, setText] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [ex, setEx] = useState(0);
  const [pinged, setPinged] = useState<Signal | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const advanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const id = setInterval(() => setEx((i) => (i + 1) % EXAMPLES.length), 2800);
    return () => clearInterval(id);
  }, []);
  useEffect(() => () => {
    if (advanceRef.current) clearTimeout(advanceRef.current);
  }, []);

  const ranked = useMemo(() => rank(answers, AVAILABLE), [answers]);
  const started = answeredCount(answers) > 0;
  const top = ranked[0];
  const topP = getStoreProduct(top.slug)!;
  const alts = ranked.slice(1, 3);
  const scopeSignals: Signal[] = answers.signals.length ? answers.signals : [];

  const expand = (scroll = true) => {
    setOpen(true);
    if (scroll) requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const understand = (value: string, go = false) => {
    const { answers: a, tags: t } = parseIntent(value, answers);
    setTags(t);
    if (t.length) setAnswers(a);
    if (go) {
      expand();
      if (t.length) setStep(a.platform ? (a.channels ? 3 : 2) : 1);
    }
  };
  const set = (patch: Partial<Answers>, autoNext = false) => {
    setAnswers((a) => ({ ...a, ...patch }));
    if (autoNext) {
      if (advanceRef.current) clearTimeout(advanceRef.current);
      advanceRef.current = setTimeout(() => setStep((s) => Math.min(5, s + 1)), 380);
    }
  };
  const toggle = <K extends "signals" | "goals">(k: K, v: Answers[K][number]) =>
    setAnswers((a) => {
      const arr = a[k] as string[];
      return { ...a, [k]: arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v] };
    });
  const reset = () => {
    setAnswers(EMPTY);
    setText("");
    setTags([]);
    setStep(0);
  };
  const ping = (s: Signal) => {
    toggle("signals", s);
    setPinged(s);
    setTimeout(() => setPinged((p) => (p === s ? null : p)), 700);
  };

  const chIndex = answers.channels ? CHANNEL_STOPS.indexOf(answers.channels) : 1;
  const chShown = answers.channels ?? 8;

  // ── collapsed bar ──
  const bar = (
    <div className={`sf-bar-wrap${open ? " is-open" : ""}`}>
      <form
        className="sf-bar"
        onSubmit={(e) => {
          e.preventDefault();
          understand(text, true);
        }}
      >
        <label className="sf-bar-field">
          <span className="sf-bar-k">Not sure what you need?</span>
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              understand(e.target.value);
            }}
            placeholder={`e.g. ${EXAMPLES[ex]}`}
            aria-label="Tell us what you want to build"
          />
        </label>
        <BannerWave />
        <button type="submit" className="sf-bar-go" aria-expanded={open} aria-controls="setup-finder-panel">
          <Wand2 className="w-4 h-4" />
          <span>Find my setup</span>
        </button>
      </form>
      {tags.length > 0 && !open && (
        <div className="sf-bar-tags" aria-live="polite">
          {tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      )}
    </div>
  );

  // ── questions ──
  const question = [
    <div key="q0" className="sf-q">
      <h3>What do you want to do?</h3>
      <p className="sf-sub">Type it in your own words, ping the signal you care about, or pick a goal. Choose as many as you like.</p>
      <form
        className="sf-say"
        onSubmit={(e) => {
          e.preventDefault();
          understand(text, false);
          setStep(answers.platform ? 2 : 1);
        }}
      >
        <Sparkles className="w-4 h-4 sf-say-ic" />
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            understand(e.target.value);
          }}
          placeholder={`e.g. ${EXAMPLES[ex]}`}
          aria-label="Describe your project"
        />
      </form>
      <div className="sf-heard" aria-live="polite">
        {tags.length ? (
          <>
            <span>We heard:</span>
            {tags.map((t) => (
              <b key={t}>{t}</b>
            ))}
          </>
        ) : (
          <span>Try: “robot”, “sleep”, “VR”, “16 channels”, “Raspberry Pi”…</span>
        )}
      </div>
      <div className="sf-label">Ping your signal</div>
      <div className="sf-signals">
        {SIGNALS.map((s) => {
          const on = answers.signals.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => ping(s.id)}
              className={`sf-sig${on ? " on" : ""}${pinged === s.id ? " ping" : ""}`}
              style={{ ["--c" as string]: SIGNAL_COLORS[s.id] }}
            >
              <Scope signals={[s.id]} className="sf-sig-scope" line={1.5} />
              <span className="sf-sig-t">
                <b>{s.label}</b>
                <span>
                  {s.body} · {s.hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="sf-label">…or pick a goal</div>
      <div className="sf-goals">
        {GOALS.map((g) => (
          <Choice key={g.id} on={answers.goals.includes(g.id)} onClick={() => toggle("goals", g.id)} title={g.label} hint={g.hint} lead={<span className="sf-emoji">{g.emoji}</span>} />
        ))}
      </div>
    </div>,

    <div key="q1" className="sf-q">
      <h3>Where will it run?</h3>
      <p className="sf-sub">The computer or board that reads the signal.</p>
      <div className="sf-grid">
        {PLATFORMS.map((p) => (
          <Choice key={p.id} on={answers.platform === p.id} onClick={() => set({ platform: answers.platform === p.id ? null : p.id }, answers.platform !== p.id)} title={p.label} hint={p.hint} />
        ))}
      </div>
    </div>,

    <div key="q2" className="sf-q">
      <h3>How many channels?</h3>
      <p className="sf-sub">One channel is one electrode. More channels cover more of the head (or more muscles).</p>
      <div className="sf-ch">
        <Head n={chShown} />
        <div className="sf-ch-ctl">
          <div className="sf-ch-n">
            <b>{chShown}</b>
            <span>{chShown === 1 ? "channel" : "channels"}</span>
          </div>
          <input
            type="range"
            min={0}
            max={CHANNEL_STOPS.length - 1}
            step={1}
            value={chIndex}
            onChange={(e) => set({ channels: CHANNEL_STOPS[Number(e.target.value)] })}
            aria-label="Number of channels"
            className="sf-range"
          />
          <div className="sf-ticks">
            {CHANNEL_STOPS.map((c) => (
              <button key={c} type="button" className={answers.channels === c ? "on" : ""} onClick={() => set({ channels: c })}>
                {c}
              </button>
            ))}
          </div>
          <p className="sf-hint">
            {chShown === 1 && "Great for a single muscle, heartbeat or blink."}
            {chShown === 8 && "Most BCI demos, focus and alpha, a few muscles."}
            {chShown === 16 && "Wider coverage: motor imagery, richer data."}
            {chShown === 24 && "Dense coverage for research on a Raspberry Pi."}
            {chShown === 32 && "Full research-grade head coverage."}
            {chShown === 128 && "High-density brain maps and source analysis."}
          </p>
          <button type="button" className="sf-link" onClick={() => set({ channels: null }, true)}>
            I don’t know, skip
          </button>
        </div>
      </div>
    </div>,

    <div key="q3" className="sf-q">
      <h3>How will it be used?</h3>
      <p className="sf-sub">This decides between a cable and a battery.</p>
      <div className="sf-grid three">
        {MOBILITY.map((m) => (
          <Choice key={m.id} on={answers.mobility === m.id} onClick={() => set({ mobility: answers.mobility === m.id ? null : m.id }, answers.mobility !== m.id)} title={m.label} hint={m.hint} />
        ))}
      </div>
    </div>,

    <div key="q4" className="sf-q">
      <h3>Your experience?</h3>
      <p className="sf-sub">So we don’t hand a first-timer a 128-channel lab rig.</p>
      <div className="sf-grid three">
        {LEVELS.map((l) => (
          <Choice key={l.id} on={answers.level === l.id} onClick={() => set({ level: answers.level === l.id ? null : l.id }, answers.level !== l.id)} title={l.label} hint={l.hint} />
        ))}
      </div>
    </div>,
  ];

  // ── result ──
  const addOns = addOnsFor(top.slug, answers).map((s) => getStoreProduct(s)).filter((p): p is StoreProduct => !!p);
  const priced = [topP, ...addOns].filter((p) => typeof p.price === "number");
  const total = priced.reduce((s, p) => s + (p.price as number), 0);

  const result = (
    <div className="sf-result">
      <div className="sf-res-top">
        <div className="sf-res-img">
          <Image src={topP.heroImage} alt={topP.name} width={320} height={320} className="sf-img" />
        </div>
        <div className="sf-res-body">
          <div className="sf-kick">Your setup</div>
          <div className="sf-res-name">
            <h3>{topP.name}</h3>
            <Ring pct={top.pct} size={60} />
          </div>
          <p className="sf-res-why">{PROFILES[top.slug].why}</p>
          <ul className="sf-reasons">
            {top.reasons.slice(0, 4).map((r) => (
              <li key={r}>
                <Check className="w-4 h-4" />
                {r}
              </li>
            ))}
            {top.warnings.slice(0, 2).map((r) => (
              <li key={r} className="warn">
                <TriangleAlert className="w-4 h-4" />
                {r}
              </li>
            ))}
          </ul>
          <div className="sf-res-cta">
            <Link href={topP.storePath} className="sf-btn primary">
              {statusOf(topP) ? "See details" : "View in store"} <ArrowRight className="w-4 h-4" />
            </Link>
            <span className="sf-price">
              {getStoreProductPriceDisplay(topP)}
              {statusOf(topP) && <em>{statusOf(topP)}</em>}
            </span>
          </div>
        </div>
      </div>

      <SetupDemo key={top.slug} slug={top.slug} answers={answers} />

      {addOns.length > 0 && (
        <div className="sf-addons">
          <div className="sf-label">Complete the setup</div>
          <ul>
            {addOns.map((p) => (
              <li key={p.slug}>
                <Image src={p.heroImage} alt="" width={56} height={56} className="sf-addon-img" />
                <Link href={p.storePath}>{p.name}</Link>
                <span>{getStoreProductPriceDisplay(p)}</span>
              </li>
            ))}
          </ul>
          {priced.length > 1 && (
            <div className="sf-total">
              Setup total <b>{formatUsd(total)}</b>
              {priced.length < addOns.length + 1 && <span> + items without a price yet</span>}
            </div>
          )}
        </div>
      )}

      <div className="sf-label">Also consider</div>
      <div className="sf-alts">
        {alts.map((r) => {
          const p = getStoreProduct(r.slug)!;
          return (
            <Link key={r.slug} href={p.storePath} className="sf-alt">
              <Image src={p.heroImage} alt="" width={80} height={80} className="sf-alt-img" />
              <span className="sf-alt-t">
                <b>{p.name}</b>
                <span>{PROFILES[r.slug].why}</span>
                <em>
                  {r.pct}% match · {getStoreProductPriceDisplay(p)}
                </em>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );

  // ── live match (right column) ──
  const live = (
    <aside className="sf-live" aria-live="polite">
      <div className="sf-live-scope">
        <Scope signals={scopeSignals} className="sf-live-canvas" grid line={1.8} />
        <div className="sf-live-scope-l">
          {scopeSignals.length ? (
            scopeSignals.map((s) => (
              <span key={s} style={{ color: SIGNAL_COLORS[s] }}>
                {s}
              </span>
            ))
          ) : (
            <span>Waiting for your signal…</span>
          )}
        </div>
      </div>
      {started ? (
        <>
          <div className="sf-kick">Best match so far</div>
          <div className="sf-live-top" key={top.slug}>
            <Image src={topP.heroImage} alt={topP.name} width={160} height={160} className="sf-live-img" />
            <div>
              <b>{topP.name}</b>
              <span>{topP.channels}</span>
              <span>{getStoreProductPriceDisplay(topP)}</span>
            </div>
            <Ring pct={top.pct} size={56} />
          </div>
          <ul className="sf-live-list">
            {ranked.slice(1, 4).map((r) => (
              <li key={r.slug}>
                <span>{getStoreProduct(r.slug)!.shortName}</span>
                <i>
                  <i style={{ width: `${r.pct}%` }} />
                </i>
                <em>{r.pct}%</em>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="sf-live-empty">
          <b>{Object.keys(PROFILES).length} boards</b>
          <span>Answer anything and the best match appears here, live.</span>
        </div>
      )}
    </aside>
  );

  return (
    <div className="contents">
      {bar}
      {open && (
        <div id="setup-finder-panel" ref={panelRef} className="sf-panel" role="region" aria-label="Setup Finder">
          <div className="sf-glow a" />
          <div className="sf-glow b" />
          <header className="sf-head-row">
            <div className="sf-title">
              <Wand2 className="w-5 h-5" />
              <b>Setup Finder</b>
              <span>Answer a few questions, get the hardware that fits.</span>
            </div>
            <nav className="sf-steps" aria-label="Steps">
              {STEPS.map((s, i) => (
                <button key={s} type="button" onClick={() => setStep(i)} className={`${step === i ? "now" : ""} ${i < step || step === 5 ? "done" : ""}`}>
                  <i>{i + 1}</i>
                  <span>{s}</span>
                </button>
              ))}
              <button type="button" onClick={() => setStep(5)} className={step === 5 ? "now" : ""}>
                <i>★</i>
                <span>Result</span>
              </button>
            </nav>
            <div className="sf-head-act">
              <button type="button" onClick={reset} className="sf-icon" aria-label="Start over" title="Start over">
                <RotateCcw className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => setOpen(false)} className="sf-icon" aria-label="Collapse Setup Finder" title="Collapse">
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </header>

          <div className={`sf-body${step === 5 ? " is-result" : ""}`}>
            <div className="sf-main" key={step}>
              {step < 5 ? question[step] : result}
              <div className="sf-nav">
                {step > 0 ? (
                  <button type="button" className="sf-btn ghost" onClick={() => setStep(step - 1)}>
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                ) : (
                  <span />
                )}
                {step < 4 && (
                  <button type="button" className="sf-btn" onClick={() => setStep(step + 1)}>
                    {step === 0 && !started ? "Skip" : "Next"} <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                {step === 4 && (
                  <button type="button" className="sf-btn primary" onClick={() => setStep(5)}>
                    See my setup <Sparkles className="w-4 h-4" />
                  </button>
                )}
                {step === 5 && (
                  <button type="button" className="sf-btn" onClick={() => setStep(0)}>
                    Change answers
                  </button>
                )}
              </div>
            </div>
            {step < 5 && live}
          </div>
        </div>
      )}
    </div>
  );
}
