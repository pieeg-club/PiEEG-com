"use client";

/**
 * PiEEG in one graph: the interactive story on /about.
 *
 * Top tabs switch what the big panel shows:
 *   Everything  – every line on one graph (% of today's value), every milestone as a dot
 *   Devices     – the hardware explorer from the home page (person with devices)
 *   Software    – the platform explorer from the home page
 *   Academy     – courses, 1020 Academy, Kaggle and the universities that use PiEEG
 *   Community   – Discord, hackathons, Thingiverse, Kaggle and maker competitions
 * Numbers on the left are clickable too: each one tells its own story
 * (a line chart in real units, the world map, or the community view).
 *
 * Under the graphs, a shelf shows everything created up to the time cursor:
 * move the cursor (hover, drag or Play) and devices, releases or repos appear.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Maximize2, Pause, Play, RotateCcw } from "lucide-react";
import HardwareBench from "@/components/home/HardwareBench";
import PlatformBench from "@/components/home/PlatformBench";
import WorldMap from "@/components/home/WorldMap";
import AcademicCustomers from "@/components/home/AcademicCustomers";
import { MILESTONES, type Milestone } from "./story-data";
import { COMMITS_BEFORE_START, COMMITS_PER_MONTH, REPO_FIRST_COMMIT } from "./github-history";
import { ACADEMY_EVENTS, COMMUNITY_EVENTS, DEVICES, type CommunityEvent } from "./growth-data";
import ghData from "@/data/github-contributors.json";
import "./growth.css";

/* ------------------------------------------------------------------ time */

const MONTHS = COMMITS_PER_MONTH.length; // 60: Jan 2022 .. Dec 2026
const START_YEAR = 2022;
const LAST = MONTHS - 1;
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthIndex(date: string) {
  const y = Number(date.slice(0, 4));
  const m = Number(date.slice(5, 7)) || 1;
  return Math.max(0, Math.min(LAST, (y - START_YEAR) * 12 + (m - 1)));
}
const monthLabel = (i: number) => `${MONTH_NAMES[i % 12]} ${START_YEAR + Math.floor(i / 12)}`;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const yearSum = (arr: number[], year: number) => arr.slice((year - START_YEAR) * 12, (year - START_YEAR + 1) * 12).reduce((a, b) => a + b, 0);

/* ---------------------------------------------------------------- tracks */

type Track = "devices" | "software" | "academy" | "community" | "other";
const ACADEMY = /academy|course|kaggle|challenge/i;

function trackOf(m: Milestone): Track {
  if (m.kind === "hardware") return "devices";
  if (m.kind === "software" || m.kind === "ai") return "software";
  if (m.kind === "community") return ACADEMY.test(m.title) ? "academy" : "community";
  return "other";
}

const TRACKS: Record<Track, { label: string; color: string }> = {
  devices: { label: "Hardware", color: "#22d3ee" },
  software: { label: "Software & AI", color: "#a78bfa" },
  academy: { label: "Academy", color: "#facc15" },
  community: { label: "Community", color: "#34d399" },
  other: { label: "Press & company", color: "#94a3b8" },
};

/* ----------------------------------------------------------------- items */

/** Anything that happened on a date: a milestone, a device, a repo. */
type Item = { i: number; title: string; when: string; text: string; img?: string; href: string; color: string };

const MS = [...MILESTONES].sort((a, b) => a.date.localeCompare(b.date));
const msItem = (m: Milestone): Item => ({
  i: monthIndex(m.date),
  title: m.title,
  when: m.yearOnly ? m.date.slice(0, 4) : monthLabel(monthIndex(m.date)),
  text: m.blurb,
  img: m.image,
  href: m.href,
  color: TRACKS[trackOf(m)].color,
});

const DEVICE_ITEMS: Item[] = DEVICES.map((d) => ({
  i: monthIndex(d.date), title: d.name, when: monthLabel(monthIndex(d.date)), text: d.note, img: d.img, href: d.href, color: TRACKS.devices.color,
}));
const dateLabel = (d: string) => `${MONTH_NAMES[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
const REPO_ITEMS: Item[] = REPO_FIRST_COMMIT.map((r) => ({
  i: monthIndex(r.date), title: r.repo, when: dateLabel(r.date), text: "First commit on GitHub", href: `https://github.com/pieeg-club/${r.repo}`, color: "#f472b6",
}));
const SOFTWARE_ITEMS = MS.filter((m) => trackOf(m) === "software").map(msItem);
const ACADEMY_ITEMS = MS.filter((m) => trackOf(m) === "academy" || trackOf(m) === "community").map(msItem);
const STORY_ITEMS = MS.map(msItem);

/* ---------------------------------------------------------------- series */

type SeriesId = "github" | "software" | "academy" | "devices" | "story";

type Series = { id: SeriesId; label: string; unit: string; color: string; values: number[]; items: Item[]; shelf: string };

const countUp = (items: Item[]) => {
  const per = new Array<number>(MONTHS).fill(0);
  for (const it of items) per[it.i] += 1;
  return per.reduce<number[]>((acc, v) => [...acc, (acc[acc.length - 1] ?? 0) + v], []);
};
const COMMITS_CUM = COMMITS_PER_MONTH.reduce<number[]>((acc, v) => [...acc, (acc[acc.length - 1] ?? COMMITS_BEFORE_START) + v], []);

const SERIES: Series[] = [
  { id: "github", label: "GitHub commits", unit: "commits", color: "#f472b6", values: COMMITS_CUM, items: REPO_ITEMS, shelf: "Repositories" },
  { id: "software", label: "Software & AI releases", unit: "releases", color: TRACKS.software.color, values: countUp(SOFTWARE_ITEMS), items: SOFTWARE_ITEMS, shelf: "Software released" },
  { id: "academy", label: "Academy & community", unit: "milestones", color: TRACKS.community.color, values: countUp(ACADEMY_ITEMS), items: ACADEMY_ITEMS, shelf: "Academy & community" },
  { id: "devices", label: "Devices created", unit: "devices", color: TRACKS.devices.color, values: countUp(DEVICE_ITEMS), items: DEVICE_ITEMS, shelf: "Devices created" },
  { id: "story", label: "Our story", unit: "milestones", color: "#ffffff", values: countUp(STORY_ITEMS), items: STORY_ITEMS, shelf: "Devices created" },
];
const S = Object.fromEntries(SERIES.map((s) => [s.id, s])) as Record<SeriesId, Series>;

function storyLine(id: SeriesId) {
  const s = S[id];
  const total = s.values[LAST];
  const in2026 = s.items.filter((it) => it.i >= 48).length;
  if (id === "github") {
    const c25 = yearSum(COMMITS_PER_MONTH, 2025);
    const c26 = yearSum(COMMITS_PER_MONTH, 2026);
    return `${fmt(total)} commits in ${REPO_FIRST_COMMIT.length} public repositories. ${fmt(c26)} of them in 2026 alone, ${(c26 / Math.max(1, c25)).toFixed(1)}× more than 2025.`;
  }
  if (id === "devices") return `${total} devices in four years, from one Raspberry Pi shield to 48-channel wireless. ${in2026} of them launched in 2026.`;
  if (id === "software") return `${total} software and AI releases${in2026 === total ? ", all in 2026" : `: ${in2026} of them in 2026`}, from a browser SDK to an AI agent that reads live EEG.`;
  if (id === "academy") return `${total} academy and community milestones: Discord, courses, hackathons, Thingiverse and Kaggle competitions.`;
  return `${total} milestones since the first paper in January 2022.`;
}

const PINS = [
  { date: "2023-04", label: "520% on Crowd Supply" },
  { date: "2024-04", label: "First units ship" },
  { date: "2025-04", label: "Discord 5,000" },
  { date: "2026-06", label: "AI agent" },
  { date: "2026-11", label: "XR on Kickstarter" },
];

/* --------------------------------------------------------------- GitHub */

type GhRepo = { stars?: number; stargazers_count?: number };
const GH = ghData as unknown as { stars?: number; repositories?: GhRepo[] };
const GH_REPOS = Array.isArray(GH.repositories) ? GH.repositories : [];
const STARS_FALLBACK = GH.stars ?? (GH_REPOS.reduce((a, r) => a + (r.stars ?? r.stargazers_count ?? 0), 0) || 2100);

function useGithubStars() {
  const [stars, setStars] = useState(STARS_FALLBACK);
  useEffect(() => {
    let alive = true;
    fetch("https://api.github.com/orgs/pieeg-club/repos?per_page=100&type=public")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((repos: { stargazers_count: number }[]) => {
        const total = repos.reduce((a, r) => a + (r.stargazers_count || 0), 0);
        if (alive && total > 0) setStars(total);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return stars;
}

/* ------------------------------------------------------------ geometry */

const W = 1000;
const H = 470;
const PAD = { l: 52, r: 20, t: 50 };
const PLOT_B = 330;
const LANE_T = 372;
const xOf = (i: number) => PAD.l + (i / LAST) * (W - PAD.l - PAD.r);
const yOf = (p: number) => PLOT_B - p * (PLOT_B - PAD.t);
const MAX_COMMITS = Math.max(...COMMITS_PER_MONTH);

function niceMax(v: number) {
  const p = 10 ** Math.floor(Math.log10(Math.max(1, v)));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}
function path(values: number[], max: number) {
  return values.map((v, i) => `${i ? "L" : "M"}${xOf(i).toFixed(1)},${yOf(v / max).toFixed(1)}`).join("");
}

/* milestone dots for the Everything lane: same month stacks upwards */
const LANE_DOTS = (() => {
  const used = new Map<number, number>();
  return MS.map((m) => {
    const it = msItem(m);
    const n = used.get(it.i) ?? 0;
    used.set(it.i, n + 1);
    return { it, track: trackOf(m), x: xOf(it.i), y: LANE_T + 62 - n * 11 };
  });
})();

/* ---------------------------------------------------------------- modes */

type Mode = "graph" | "single" | "hardware" | "software" | "academy" | "community" | "map";

const TABS: { id: Mode; label: string; color: string; count: number }[] = [
  { id: "graph", label: "Everything", color: "#ffffff", count: MS.length },
  { id: "hardware", label: "PiEEG devices", color: TRACKS.devices.color, count: DEVICES.length },
  { id: "software", label: "PiEEG software", color: TRACKS.software.color, count: SOFTWARE_ITEMS.length },
  { id: "academy", label: "Academy", color: TRACKS.academy.color, count: ACADEMY_EVENTS.length },
  { id: "community", label: "Community", color: TRACKS.community.color, count: COMMUNITY_EVENTS.length },
];

/* ================================================================ main */

export default function PiEEGGrowth() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("graph");
  const [single, setSingle] = useState<SeriesId>("devices");
  const [cursor, setCursor] = useState(LAST);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState<Item | null>(null);
  const stars = useGithubStars();

  const play = useCallback(() => {
    setHover(null);
    setCursor(0);
    setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setCursor((c) => {
        if (c >= LAST) {
          setPlaying(false);
          return c;
        }
        return c + 1;
      });
    }, 210);
    return () => window.clearInterval(id);
  }, [playing]);

  /* play once when the graph first comes into view */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          play();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [play]);

  const isTimed = mode === "graph" || mode === "single";

  const go = (m: Mode, s?: SeriesId) => {
    setMode(m);
    if (s) setSingle(s);
    setHover(null);
    if (m === "graph" || m === "single") play();
    else {
      setPlaying(false);
      setCursor(LAST);
    }
  };

  const fullscreen = () => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  const scrub = (e: React.PointerEvent<SVGSVGElement>) => {
    if (playing) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    setCursor(Math.max(0, Math.min(LAST, Math.round(((x - PAD.l) / (W - PAD.l - PAD.r)) * LAST))));
  };

  const shelfSeries = mode === "single" ? S[single] : S.story;
  const shelfItems = shelfSeries.id === "story" ? DEVICE_ITEMS : shelfSeries.items;
  const shelfLabel = shelfSeries.shelf;

  const leftActive = (key: string) =>
    (key === "countries" && mode === "map") ||
    (key === "discord" && mode === "community") ||
    (key === "story" && mode === "graph") ||
    (mode === "single" && key === single);

  const atEnd = cursor === LAST;
  const discordKnown = !isTimed || cursor >= monthIndex("2025-04");

  return (
    <section id="story" className="dark pg-root scroll-mt-20">
      <div ref={wrapRef} className="pg-wrap">
        <div className="pg-head">
          <div>
            <p className="pg-eyebrow">The PiEEG story · 2022 to today</p>
            <h2 className="pg-title">
              PiEEG in one graph. <span className="pg-grad">Growing faster every year.</span>
            </h2>
          </div>
          <div className="pg-controls">
            {isTimed && (
              <button type="button" className="pg-btn pg-btn-main" onClick={() => (playing ? setPlaying(false) : play())}>
                {playing ? <Pause className="size-4" /> : atEnd ? <RotateCcw className="size-4" /> : <Play className="size-4" />}
                {playing ? "Pause" : atEnd ? "Replay" : "Play"}
              </button>
            )}
            <button type="button" className="pg-btn" onClick={fullscreen} aria-label="Fullscreen">
              <Maximize2 className="size-4" />
            </button>
          </div>
        </div>

        {/* top tabs */}
        <div className="pg-tabs" role="tablist" aria-label="Show">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={mode === t.id}
              className="pg-tab"
              style={{ ["--c" as string]: t.color }}
              onClick={() => go(t.id)}
            >
              <span className="pg-tab-dot" />
              {t.label}
              <span className="pg-tab-n">{t.count}</span>
            </button>
          ))}
        </div>

        <div className="pg-grid">
          {/* left: choose a story */}
          <aside className="pg-side" aria-label="Choose a story">
            <div className="pg-when">{isTimed ? monthLabel(cursor) : "Today"}</div>

            <button type="button" className={`pg-stat ${leftActive("countries") ? "is-active" : ""}`} style={{ ["--c" as string]: "#38bdf8" }} onClick={() => go("map")}>
              <span className="pg-stat-n">106</span>
              <span className="pg-stat-l">countries use PiEEG Server</span>
              <span className="pg-stat-s">hardware shipped to 49 · see the map</span>
            </button>
            <button type="button" className={`pg-stat ${leftActive("discord") ? "is-active" : ""}`} style={{ ["--c" as string]: "#818cf8" }} onClick={() => go("community")}>
              <span className="pg-stat-n">{discordKnown ? "5,000+" : "—"}</span>
              <span className="pg-stat-l">Discord members</span>
              <span className="pg-stat-s">first count, April 2025</span>
            </button>

            {SERIES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`pg-stat ${leftActive(s.id) ? "is-active" : ""}`}
                style={{ ["--c" as string]: s.color }}
                onClick={() => (s.id === "story" ? go("graph") : go("single", s.id))}
              >
                <span className="pg-stat-n">
                  <i className="pg-swatch" />
                  {fmt(isTimed ? s.values[cursor] : s.values[LAST])}
                </span>
                <span className="pg-stat-l">{s.label}</span>
                {s.id === "github" && (
                  <span className="pg-stat-s">
                    {REPO_ITEMS.filter((r) => r.i <= (isTimed ? cursor : LAST)).length} repos
                    {atEnd || !isTimed ? ` · ${fmt(stars)}+ stars` : ""}
                  </span>
                )}
              </button>
            ))}
            <p className="pg-hint">Click any number to see its story.</p>
          </aside>

          {/* right: the big panel */}
          <div className="pg-main" key={mode === "single" ? `single-${single}` : mode}>
            {mode === "graph" && (
              <>
                <EverythingChart cursor={cursor} playing={playing} hover={hover} setHover={setHover} scrub={scrub} reset={() => !playing && setCursor(LAST)} />
                <Shelf label={shelfLabel} items={shelfItems} cursor={cursor} onPick={() => go("hardware")} />
              </>
            )}

            {mode === "single" && (
              <>
                <SingleChart s={S[single]} cursor={cursor} playing={playing} hover={hover} setHover={setHover} scrub={scrub} reset={() => !playing && setCursor(LAST)} />
                <Shelf label={shelfLabel} items={shelfItems} cursor={cursor} onPick={single === "devices" ? () => go("hardware") : undefined} />
              </>
            )}

            {mode === "hardware" && (
              <Panel title="Every PiEEG device, on the body" text={`${DEVICES.length} devices since 2023. Pick a board and a signal to see where the electrodes go and how the data reaches the screen.`}>
                <div className="pg-embed">
                  <HardwareBench />
                </div>
              </Panel>
            )}

            {mode === "software" && (
              <Panel title="One software stack for every device" text={`${SOFTWARE_ITEMS.length} software and AI releases, ${SOFTWARE_ITEMS.every((x) => x.i >= 48) ? "all of them" : SOFTWARE_ITEMS.filter((x) => x.i >= 48).length} in 2026. Pick a piece to see what feeds it and where the signal goes.`}>
                <div className="pg-embed">
                  <PlatformBench />
                </div>
              </Panel>
            )}

            {mode === "community" && (
              <Panel title="A community that competes and builds" text="Discord, hackathons, Thingiverse designs and Kaggle competitions, in the order they happened.">
                <Stats
                  items={[
                    { n: "5,000+", l: "Discord members" },
                    { n: "80+", l: "countries on Discord" },
                    { n: "120+", l: "Kaggle teams" },
                    { n: "5", l: "maker grants" },
                    { n: "$1,000", l: "headset challenge prizes" },
                  ]}
                />
                <Events events={COMMUNITY_EVENTS} color={TRACKS.community.color} />
              </Panel>
            )}

            {mode === "academy" && (
              <Panel title="Learn BCI with real brain data" text="Courses, 1020 Academy, open Kaggle notebooks and competitions, and the universities that teach with PiEEG.">
                <Stats
                  items={[
                    { n: "1020", l: "Academy with live EEG" },
                    { n: "120+", l: "Kaggle teams" },
                    { n: "106", l: "countries on PiEEG Server" },
                  ]}
                />
                <Events events={ACADEMY_EVENTS} color={TRACKS.academy.color} />
                <div className="pg-embed pg-embed-academia">
                  <AcademicCustomers />
                </div>
              </Panel>
            )}

            {mode === "map" && (
              <Panel title="PiEEG around the world" text="Researchers in 106 countries use PiEEG Server. Hardware has shipped to 49 countries on 6 continents.">
                <div className="pg-embed">
                  <WorldMap />
                </div>
              </Panel>
            )}
          </div>
        </div>

        <p className="pg-sources">
          Sources: milestones from the{" "}
          <Link href="/news" className="pg-link">
            PiEEG newsroom
          </Link>
          , Crowd Supply, arXiv and press coverage. GitHub: commit history of {REPO_FIRST_COMMIT.length} public{" "}
          <a href="https://github.com/pieeg-club" target="_blank" rel="noopener noreferrer" className="pg-link">
            pieeg-club
          </a>{" "}
          repositories, stars live from the GitHub API. Discord: April 2025 announcement. Countries: PiEEG Server and shipping map.
        </p>
      </div>
    </section>
  );
}

/* ============================================================ pieces */

type ChartProps = {
  cursor: number;
  playing: boolean;
  hover: Item | null;
  setHover: (it: Item | null) => void;
  scrub: (e: React.PointerEvent<SVGSVGElement>) => void;
  reset: () => void;
};

function Glow() {
  return (
    <filter id="pg-glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="4" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  );
}

function Years({ bottom }: { bottom: number }) {
  return (
    <>
      {Array.from({ length: 5 }, (_, k) => (
        <g key={k}>
          <line x1={xOf(k * 12)} x2={xOf(k * 12)} y1={PAD.t} y2={bottom} className="pg-gridline is-year" />
          <text x={xOf(k * 12 + 5.5)} y={PLOT_B + 22} className="pg-year" textAnchor="middle">
            {START_YEAR + k}
          </text>
        </g>
      ))}
    </>
  );
}

function StoryCard({ it }: { it: Item }) {
  return (
    <a
      key={it.title + it.when}
      href={it.href}
      target={it.href.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
      className="pg-card"
      style={{ left: `${Math.min(70, Math.max(2, (xOf(it.i) / W) * 100 - 14))}%`, ["--c" as string]: it.color }}
    >
      {it.img && <img src={it.img} alt="" className="pg-card-img" />}
      <span className="pg-card-meta">{it.when}</span>
      <span className="pg-card-title">
        {it.title} <ArrowUpRight className="inline size-3.5 opacity-60" />
      </span>
      <span className="pg-card-blurb">{it.text}</span>
    </a>
  );
}

/* Everything: all lines as % of today, plus the milestone lane */
function EverythingChart({ cursor, playing, hover, setHover, scrub, reset }: ChartProps) {
  const shown = LANE_DOTS.filter((d) => d.it.i <= cursor);
  const latest = shown[shown.length - 1]?.it ?? null;
  const card = hover ?? (playing || cursor < LAST ? latest : null);

  return (
    <div className="pg-chart">
      <div className="pg-chart-note">Every line as % of its value today. Hover to travel in time, click a number on the left for its story.</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="pg-svg" onPointerMove={scrub} onPointerLeave={reset} role="img" aria-label="PiEEG growth 2022 to 2026">
        <defs>
          <clipPath id="pg-cut-all">
            <rect x="0" y="0" width={xOf(cursor) + 1} height={H} />
          </clipPath>
          <Glow />
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((p) => (
          <g key={p}>
            <line x1={PAD.l} x2={W - PAD.r} y1={yOf(p)} y2={yOf(p)} className="pg-gridline" />
            <text x={PAD.l - 8} y={yOf(p) + 4} className="pg-axis" textAnchor="end">
              {Math.round(p * 100)}%
            </text>
          </g>
        ))}
        <Years bottom={LANE_T + 70} />

        <g clipPath="url(#pg-cut-all)" opacity={0.5}>
          {COMMITS_PER_MONTH.map((c, i) => {
            const h = (c / MAX_COMMITS) * 120;
            return <rect key={i} x={xOf(i) - 5} y={PLOT_B - h} width={10} height={h} rx={2} fill="#f472b6" opacity={0.35} />;
          })}
        </g>

        <g clipPath="url(#pg-cut-all)">
          {SERIES.map((s) => (
            <path key={s.id} d={path(s.values, s.values[LAST] || 1)} fill="none" stroke={s.color} strokeWidth={s.id === "story" ? 3.2 : 2.4} strokeLinejoin="round" filter="url(#pg-glow)" />
          ))}
        </g>

        {PINS.map((p, k) => {
          const i = monthIndex(p.date);
          const y = PAD.t - 22 + (k % 2) * 15;
          return (
            <g key={p.date} className={`pg-pin ${i <= cursor ? "is-on" : ""}`}>
              <line x1={xOf(i)} x2={xOf(i)} y1={y + 4} y2={PLOT_B} />
              <text x={xOf(i)} y={y} textAnchor={i > LAST - 8 ? "end" : "middle"}>
                {p.label}
              </text>
            </g>
          );
        })}

        <line x1={xOf(cursor)} x2={xOf(cursor)} y1={PAD.t - 4} y2={LANE_T + 70} className="pg-cursor" />
        {SERIES.map((s) => (
          <circle key={s.id} cx={xOf(cursor)} cy={yOf(s.values[cursor] / (s.values[LAST] || 1))} r={5} fill={s.color} className="pg-head-dot" />
        ))}

        <text x={PAD.l - 8} y={LANE_T + 20} className="pg-axis" textAnchor="end">
          story
        </text>
        <line x1={PAD.l} x2={W - PAD.r} y1={LANE_T + 66} y2={LANE_T + 66} className="pg-gridline" />
        {LANE_DOTS.map((d, k) => (
          <circle
            key={k}
            cx={d.x}
            cy={d.y}
            r={hover === d.it ? 7 : 4.6}
            fill={TRACKS[d.track].color}
            className="pg-dot"
            opacity={d.it.i <= cursor ? 1 : 0.18}
            tabIndex={0}
            onPointerEnter={() => setHover(d.it)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(d.it)}
            onBlur={() => setHover(null)}
            aria-label={`${d.it.when}: ${d.it.title}`}
          />
        ))}
      </svg>
      {card && <StoryCard it={card} />}
      <div className="pg-legend">
        {SERIES.map((s) => (
          <span key={s.id}>
            <i className="pg-legend-bar" style={{ background: s.color }} /> {s.label}
          </span>
        ))}
        <span>
          <i className="pg-legend-bar" style={{ background: "#f472b6", opacity: 0.45 }} /> commits per month
        </span>
      </div>
    </div>
  );
}

/* One series in real units: the line tells its story event by event */
function SingleChart({ s, cursor, playing, hover, setHover, scrub, reset }: ChartProps & { s: Series }) {
  const max = niceMax(s.values[LAST]);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((p) => p * max);
  const isRepo = s.id === "github";
  const withImg = s.id === "devices";

  // dot positions: count series sit on their own step, repos sit on the commit line
  const used = new Map<number, number>();
  const dots = s.items.map((it, n) => {
    const k = used.get(it.i) ?? 0;
    used.set(it.i, k + 1);
    const y = isRepo ? yOf(s.values[it.i] / max) : yOf((n + 1) / max);
    const x = xOf(it.i) + (isRepo ? k * 7 : 0);
    return { it, x, y };
  });
  const shown = dots.filter((d) => d.it.i <= cursor);
  const latest = shown[shown.length - 1]?.it ?? null;
  const card = hover ?? (playing || cursor < LAST ? latest : null);
  const d = path(s.values, max);

  return (
    <div className="pg-chart pg-single" style={{ ["--c" as string]: s.color }}>
      <div className="pg-single-head">
        <div className="pg-single-n">
          {fmt(s.values[cursor])} <span>{s.unit}</span>
        </div>
        <p className="pg-single-story">{storyLine(s.id)}</p>
      </div>
      <svg viewBox={`0 0 ${W} ${H - 70}`} className="pg-svg" onPointerMove={scrub} onPointerLeave={reset} role="img" aria-label={`${s.label} from 2022 to 2026`}>
        <defs>
          <clipPath id={`pg-cut-${s.id}`}>
            <rect x="0" y="0" width={xOf(cursor) + 1} height={H} />
          </clipPath>
          <linearGradient id={`pg-area-${s.id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={s.color} stopOpacity="0.32" />
            <stop offset="100%" stopColor={s.color} stopOpacity="0" />
          </linearGradient>
          {withImg &&
            dots.map((p, k) => (
              <clipPath key={k} id={`pg-img-${k}`}>
                <circle cx={p.x} cy={p.y} r={14} />
              </clipPath>
            ))}
          <Glow />
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={yOf(t / max)} y2={yOf(t / max)} className="pg-gridline" />
            <text x={PAD.l - 8} y={yOf(t / max) + 4} className="pg-axis" textAnchor="end">
              {fmt(t)}
            </text>
          </g>
        ))}
        <Years bottom={PLOT_B} />

        {isRepo && (
          <g clipPath={`url(#pg-cut-${s.id})`}>
            {COMMITS_PER_MONTH.map((c, i) => {
              const h = (c / MAX_COMMITS) * 130;
              return <rect key={i} x={xOf(i) - 5} y={PLOT_B - h} width={10} height={h} rx={2} fill={s.color} opacity={0.28} />;
            })}
            <text x={W - PAD.r} y={PLOT_B - 136} className="pg-axis" textAnchor="end">
              bars: commits per month (peak {MAX_COMMITS})
            </text>
          </g>
        )}

        <g clipPath={`url(#pg-cut-${s.id})`}>
          <path d={`${d}L${xOf(LAST)},${PLOT_B}L${xOf(0)},${PLOT_B}Z`} fill={`url(#pg-area-${s.id})`} />
          <path d={d} fill="none" stroke={s.color} strokeWidth={3} strokeLinejoin="round" filter="url(#pg-glow)" />
        </g>

        <line x1={xOf(cursor)} x2={xOf(cursor)} y1={PAD.t - 10} y2={PLOT_B} className="pg-cursor" />

        {dots.map((p, k) => {
          const past = p.it.i <= cursor;
          const on = hover === p.it;
          return (
            <g
              key={k}
              className={`pg-sdot ${past ? "is-past" : ""}`}
              tabIndex={0}
              onPointerEnter={() => setHover(p.it)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(p.it)}
              onBlur={() => setHover(null)}
              aria-label={`${p.it.when}: ${p.it.title}`}
            >
              {withImg && p.it.img ? (
                <>
                  <circle cx={p.x} cy={p.y} r={on ? 18 : 16} fill="#0b0b12" stroke={s.color} strokeWidth={2} />
                  <image href={p.it.img} x={p.x - 14} y={p.y - 14} width={28} height={28} preserveAspectRatio="xMidYMid slice" clipPath={`url(#pg-img-${k})`} />
                </>
              ) : (
                <circle cx={p.x} cy={p.y} r={on ? 7.5 : 5.5} fill={s.color} stroke="#07070b" strokeWidth={2} />
              )}
            </g>
          );
        })}
      </svg>
      {card && <StoryCard it={card} />}
    </div>
  );
}

/* Everything created up to the cursor */
function Shelf({ label, items, cursor, onPick }: { label: string; items: Item[]; cursor: number; onPick?: () => void }) {
  const n = items.filter((it) => it.i <= cursor).length;
  return (
    <div className="pg-shelf">
      <div className="pg-shelf-head">
        <span>
          {label} by {monthLabel(cursor)}: <b>{n}</b> of {items.length}
        </span>
        {onPick && (
          <button type="button" className="pg-link" onClick={onPick}>
            Explore every device on the body
          </button>
        )}
      </div>
      <div className="pg-shelf-row">
        {items.map((it, k) => {
          const past = it.i <= cursor;
          return (
            <a
              key={k}
              href={it.href}
              target={it.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className={`pg-tile ${past ? "is-on" : ""}`}
              style={{ ["--c" as string]: it.color }}
              title={`${it.title} · ${it.when}`}
            >
              <span className="pg-tile-img">
                {it.img ? <img src={it.img} alt="" /> : <span className="pg-tile-txt">{it.title.slice(0, 2)}</span>}
              </span>
              <span className="pg-tile-name">{it.title}</span>
              <span className="pg-tile-when">{it.when}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function Panel({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="pg-panel">
      <div className="pg-panel-head">
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      {children}
    </div>
  );
}

function Stats({ items }: { items: { n: string; l: string }[] }) {
  return (
    <div className="pg-stats">
      {items.map((s) => (
        <div key={s.l} className="pg-bigstat">
          <span>{s.n}</span>
          {s.l}
        </div>
      ))}
    </div>
  );
}

function Events({ events, color }: { events: CommunityEvent[]; color: string }) {
  return (
    <ol className="pg-events" style={{ ["--c" as string]: color }}>
      {events.map((e, k) => (
        <li key={e.title} className="pg-event" style={{ animationDelay: `${k * 70}ms` }}>
          <a href={e.href} target={e.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
            {e.img && (
              <span className="pg-event-img">
                <img src={e.img} alt="" />
                {e.stat && <b>{e.stat}</b>}
              </span>
            )}
            <span className="pg-event-when">
              {e.when}
              {e.live && <i className="pg-live">Live now</i>}
            </span>
            <span className="pg-event-title">
              {e.title} <ArrowUpRight className="inline size-3.5 opacity-60" />
            </span>
            <span className="pg-event-text">{e.text}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}
