"use client";

import { useMemo, useState } from "react";

export type RepoPoint = {
  name: string;
  created: string; // YYYY-MM-DD
  stars: number;
  forks: number;
};

const ORG_URL = "https://github.com/pieeg-club";
const W = 1000;
const H = 240;
const PAD = { top: 28, right: 28, bottom: 40, left: 48 };

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function RepoTimeline({ repos }: { repos: RepoPoint[] }) {
  const [active, setActive] = useState<number | null>(null);

  const chart = useMemo(() => {
    const sorted = [...repos].sort((a, b) => a.created.localeCompare(b.created));
    if (sorted.length === 0) return null;

    const start = Date.parse(`${sorted[0].created}T00:00:00Z`);
    // End a little after the newest repository (keeps server and browser output identical)
    const end = Date.parse(`${sorted[sorted.length - 1].created}T00:00:00Z`) + 20 * 864e5;
    const span = Math.max(end - start, 1);
    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;
    const x = (t: number) => PAD.left + ((t - start) / span) * innerW;
    const y = (count: number) => PAD.top + innerH - (count / sorted.length) * innerH;
    const maxStars = Math.max(...sorted.map((r) => r.stars), 1);

    const points = sorted.map((repo, i) => {
      const t = Date.parse(`${repo.created}T00:00:00Z`);
      return {
        ...repo,
        cx: x(t),
        cy: y(i + 1),
        r: 4 + Math.sqrt(repo.stars / maxStars) * 18,
        count: i + 1,
      };
    });

    // Step line: number of repositories over time
    let line = `M ${PAD.left} ${y(0)}`;
    for (const p of points) line += ` H ${p.cx} V ${p.cy}`;
    line += ` H ${W - PAD.right}`;
    const area = `${line} V ${y(0)} H ${PAD.left} Z`;

    const firstYear = new Date(start).getUTCFullYear();
    const lastYear = new Date(end).getUTCFullYear();
    const years = [];
    for (let yr = firstYear + 1; yr <= lastYear; yr++) {
      years.push({ yr, x: x(Date.UTC(yr, 0, 1)) });
    }

    return { points, line, area, years, baseY: y(0), firstYear };
  }, [repos]);

  if (!chart) return null;
  const hovered = active === null ? null : chart.points[active];
  // Draw big circles first so small ones stay on top and remain hoverable
  const drawOrder = chart.points
    .map((p, i) => ({ p, i }))
    .sort((a, b) => b.p.r - a.p.r);

  return (
    <figure className="m-0 mt-10">
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-2 text-left">
        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          From 1 repository in {chart.firstYear} to {chart.points.length} today
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Each circle is a repository · bigger circle = more stars · hover to explore
        </span>
      </figcaption>

      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label={`PiEEG Club repositories over time, from ${chart.firstYear} to today`}
          onMouseLeave={() => setActive(null)}
        >
          <defs>
            <linearGradient id="repo-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </linearGradient>
          </defs>

          {chart.years.map(({ yr, x }) => (
            <g key={yr}>
              <line
                x1={x}
                x2={x}
                y1={PAD.top - 10}
                y2={chart.baseY}
                className="stroke-zinc-200 dark:stroke-zinc-800"
                strokeDasharray="3 5"
              />
              <text
                x={x}
                y={H - 10}
                textAnchor="middle"
                className="fill-zinc-500 text-[13px] dark:fill-zinc-500"
              >
                {yr}
              </text>
            </g>
          ))}

          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={chart.baseY}
            y2={chart.baseY}
            className="stroke-zinc-300 dark:stroke-zinc-700"
          />

          <path d={chart.area} fill="url(#repo-area)" />
          <path
            d={chart.line}
            fill="none"
            stroke="#06b6d4"
            strokeWidth="2"
            strokeLinejoin="round"
            className="repo-line"
          />

          {hovered && (
            <line
              x1={hovered.cx}
              x2={hovered.cx}
              y1={hovered.cy}
              y2={chart.baseY}
              stroke="#06b6d4"
              strokeOpacity="0.6"
              strokeDasharray="2 3"
            />
          )}

          {drawOrder.map(({ p, i }) => {
            const isActive = active === i;
            return (
              <a
                key={p.name}
                href={`${ORG_URL}/${p.name}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${p.name}, created ${formatDate(p.created)}, ${p.stars} stars, ${p.forks} forks`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="cursor-pointer outline-none"
              >
                <circle
                  cx={p.cx}
                  cy={p.cy}
                  r={p.r}
                  className={
                    isActive
                      ? "fill-cyan-400 stroke-white dark:stroke-zinc-950"
                      : "fill-cyan-500/25 stroke-cyan-500 dark:fill-cyan-400/20 dark:stroke-cyan-400"
                  }
                  strokeWidth={isActive ? 3 : 1.5}
                  style={{ transition: "fill 150ms, stroke-width 150ms" }}
                />
              </a>
            );
          })}
        </svg>

        {hovered && (
          <div
            className="pointer-events-none absolute z-10 w-max max-w-[16rem] -translate-x-1/2 -translate-y-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
            style={{
              left: `${Math.min(Math.max((hovered.cx / W) * 100, 12), 88)}%`,
              top: `calc(${((hovered.cy - hovered.r) / H) * 100}% - 8px)`,
            }}
          >
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{hovered.name}</div>
            <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Created {formatDate(hovered.created)} · repo #{hovered.count}
            </div>
            <div className="mt-1 flex gap-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span>★ {hovered.stars.toLocaleString("en-GB")} stars</span>
              <span>⑂ {hovered.forks.toLocaleString("en-GB")} forks</span>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .repo-line { stroke-dasharray: 4000; stroke-dashoffset: 4000; animation: repo-draw 2.2s ease-out forwards; }
        @keyframes repo-draw { to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) { .repo-line { animation: none; stroke-dashoffset: 0; } }
      `}</style>
    </figure>
  );
}
