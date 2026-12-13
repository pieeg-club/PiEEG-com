"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, ChevronLeft, ChevronRight, Quote } from "lucide-react";

export type Review = {
  readonly tag: string;
  readonly quote: string;
  readonly name: string;
  readonly byline: string;
  readonly photo?: string;
  readonly initials?: string;
  readonly position: string;
  readonly href?: string;
  readonly hrefLabel?: string;
};

/**
 * Focus row: three review cards in one row, nothing overlapping.
 * The middle card is full size and sharp; the side cards are smaller and faded.
 * Arrows, dots, swipe, clicking a side card and auto-play rotate the middle card.
 */
export default function ReviewsCarousel({ reviews }: { reviews: readonly Review[] }) {
  const total = reviews.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reach, setReach] = useState(2);
  const touchX = useRef<number | null>(null);

  const go = useCallback((i: number) => setActive(((i % total) + total) % total), [total]);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1280px)");
    const mid = window.matchMedia("(min-width: 768px)");
    const update = () => setReach(wide.matches ? 2 : mid.matches ? 1 : 0);
    update();
    wide.addEventListener("change", update);
    mid.addEventListener("change", update);
    return () => {
      wide.removeEventListener("change", update);
      mid.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (paused || total < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive((p) => (p + 1) % total), 6500);
    return () => window.clearInterval(t);
  }, [paused, total]);

  // position relative to the middle card: -1 left, 0 middle, 1 right
  function offsetOf(i: number) {
    let d = i - active;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  }

  return (
    <div
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-x-clip py-3 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const delta = touchX.current - (e.changedTouches[0]?.clientX ?? touchX.current);
        touchX.current = null;
        if (Math.abs(delta) > 40) go(active + (delta > 0 ? 1 : -1));
      }}
      aria-roledescription="carousel"
      aria-label="Community reviews"
    >
      <div className="grid grid-cols-1">
        {reviews.map((review, i) => {
          const off = offsetOf(i);
          const dist = Math.abs(off);
          const middle = off === 0;
          const shown = dist <= reach;
          // position, size and fade for each distance from the middle card
          const LAYOUT = [
            { x: 0, scale: 1, opacity: 1 },
            { x: 100, scale: 0.86, opacity: 0.55 },
            { x: 188, scale: 0.74, opacity: 0.28 },
          ];
          const l = LAYOUT[Math.min(dist, 2)];
          return (
            <article
              key={review.name}
              aria-hidden={!middle}
              onClick={!middle && shown ? () => go(i) : undefined}
              className={`col-start-1 row-start-1 mx-auto flex w-[calc(100vw-3rem)] max-w-[360px] flex-col rounded-2xl border p-6 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                middle
                  ? "z-30 border-cyan-200 bg-white shadow-[0_22px_50px_-28px_rgba(8,47,73,0.3)] dark:border-cyan-900 dark:bg-zinc-900"
                  : `border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-900/50 ${
                      shown ? (dist === 1 ? "z-20" : "z-10") + " cursor-pointer hover:opacity-80" : "pointer-events-none z-0"
                    }`
              }`}
              style={{
                width: reach === 2 ? "min(360px, 22vw)" : undefined,
                transform: `translateX(${Math.sign(off) * (shown ? l.x : 260)}%) scale(${shown ? l.scale : 0.6})`,
                opacity: shown ? l.opacity : 0,
              }}
            >
              <Quote className="mb-4 size-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <blockquote className="flex-1 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                {review.quote}
              </blockquote>
              <div className="mt-6 flex items-center gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-zinc-200 dark:ring-zinc-700">
                  {review.photo ? (
                    <Image
                      src={review.photo}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                      style={{ objectPosition: review.position }}
                    />
                  ) : (
                    <span className="flex size-full items-center justify-center bg-linear-to-br from-cyan-50 to-cyan-100 text-sm font-semibold tracking-tight text-cyan-800 dark:from-cyan-950 dark:to-cyan-900 dark:text-cyan-200">
                      {review.initials}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold tracking-tight">{review.name}</p>
                  <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{review.byline}</p>
                  <p className="mt-1 text-[11px] font-medium uppercase leading-snug tracking-[0.12em] text-cyan-700 dark:text-cyan-400">
                    {review.tag}
                  </p>
                </div>
                {review.href && (
                  <a
                    href={review.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={middle ? 0 : -1}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-700 no-underline transition-colors hover:border-cyan-500 hover:text-cyan-700 dark:border-zinc-700 dark:text-zinc-200 dark:hover:text-cyan-300"
                  >
                    {review.hrefLabel ?? "Visit"}
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => go(active - 1)}
          aria-label="Previous review"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
        >
          <ChevronLeft className="size-4" />
        </button>
        <div className="flex items-center gap-1.5">
          {reviews.map((r, i) => (
            <button
              key={r.name}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show review from ${r.name}`}
              aria-current={i === active}
              className={`h-1.5 cursor-pointer rounded-full transition-all ${
                i === active ? "w-6 bg-cyan-600 dark:bg-cyan-400" : "w-1.5 bg-zinc-300 hover:bg-zinc-400 dark:bg-zinc-700"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label="Next review"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
