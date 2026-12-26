"use client";

import { RefObject, useEffect, useRef } from "react";
import { CANVAS, RestMotion, ScrollMotion, drawBuddy, layoutBuddy, loadBuddy, poseName } from "./buddy-character";
import "./buddy.css";

export type BuddyBoard = "pieeg" | "pieeg-16" | "ardeeg";

// Buddy waves hello once per visit, not every time the chat is closed.
let hasWaved = false;

type Props = {
  board: BuddyBoard;
  launcherRef: RefObject<HTMLButtonElement | null>;
  onOpen: () => void;
};

/** The animated person standing beside the Ask Buddy button. */
export function BuddyTraveler({ board, launcherRef, onOpen }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const hit = hitRef.current;
    const launcher = launcherRef.current;
    const context = canvasRef.current?.getContext("2d");
    if (!host || !hit || !launcher || !context) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const rest = new RestMotion();
    let motion = new ScrollMotion();
    let images: ReturnType<typeof loadBuddy> = null;
    let started = false;
    let firstFrame = true;
    let stale = true;
    let last = 0;
    let frame = 0;
    let timer = 0;
    let attempts = 0;
    let lastHitTest = -Infinity;
    let scrollY = Math.max(0, window.scrollY);

    const measure = () => {
      const button = launcher.getBoundingClientRect();
      const width = document.documentElement.clientWidth || innerWidth;
      const promo = document.querySelector('[data-buddy-promo="xr"]')?.getBoundingClientRect();
      const room = promo?.width && promo.left > width / 2 ? button.bottom - promo.bottom : innerHeight;
      const next = layoutBuddy(width, innerHeight, button.height || 48, room);
      host.style.transform = `translate3d(${next.pin.x}px,${next.pin.y}px,0) scale(${next.scale})`;
      return next;
    };
    let layout = measure();

    const wake = () => {
      clearTimeout(timer);
      timer = 0;
      if (started && !frame && !document.hidden) frame = requestAnimationFrame(render);
    };

    const refresh = () => {
      stale = true;
      wake();
    };

    function render(now: number) {
      frame = 0;
      if (document.hidden || !host || !hit || !launcher || !context) return;
      if (stale) {
        layout = measure();
        stale = false;
      }

      const y = Math.max(0, window.scrollY);
      const delta = y - scrollY;
      scrollY = y;

      images ??= loadBuddy(board);
      if (!images) {
        attempts += 1;
        if (attempts < 100) timer = window.setTimeout(wake, Math.min(220, 30 + attempts * 4));
        return;
      }

      const still = reducedMotion.matches;
      if (firstFrame) {
        motion = new ScrollMotion(!hasWaved && !still && y < 48);
        hasWaved = true;
        firstFrame = false;
      }

      const elapsed = last ? Math.max(0, (now - last) / 1000) : 1 / 60;
      const pose = {
        ...motion.tick(elapsed, still ? 0 : delta, innerHeight),
        rest: undefined as ReturnType<typeof rest.get> | undefined,
      };
      if (!still) pose.rest = rest.get(now, pose.welcome !== null, Math.max(pose.grip, pose.dip));

      const name = poseName(pose);
      const idle = name === "idle";
      const drawn = drawBuddy(context, images, layout, pose, document.documentElement.classList.contains("dark"));
      host.dataset.pose = name;
      host.toggleAttribute("data-active", true);
      hit.style.transform = `translate3d(${drawn.neck.x - 63}px,${drawn.neck.y - 39}px,0)`;

      // Never take clicks away from a link or button he is standing on.
      if (now - lastHitTest > (idle ? 380 : 145) || (idle && delta !== 0)) {
        lastHitTest = now;
        const button = launcher.getBoundingClientRect();
        const x = button.left + layout.pin.x + drawn.neck.x * layout.scale;
        const overControl = [0, 55, 116].some((offset) =>
          document
            .elementsFromPoint(x, button.top + layout.pin.y + (drawn.neck.y + offset) * layout.scale)
            .some(
              (element) =>
                !host.contains(element) &&
                element !== launcher &&
                element.closest('a,button,input,textarea,select,[role="button"],[contenteditable]'),
            ),
        );
        host.toggleAttribute("data-over-control", overControl);
      }

      last = motion.active ? now : 0;
      if (motion.active) wake();
      else if (pose.rest) timer = window.setTimeout(wake, pose.rest.interval);
    }

    const stop = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      rest.reset();
      motion = new ScrollMotion();
      frame = last = 0;
      scrollY = Math.max(0, window.scrollY);
    };
    const restart = () => {
      stop();
      refresh();
    };

    // The character images wait until the page itself has loaded.
    let delay = 0;
    const start = () => {
      delay = window.setTimeout(() => {
        started = true;
        scrollY = Math.max(0, window.scrollY);
        refresh();
      }, 400);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    const resize = new ResizeObserver(refresh);
    resize.observe(launcher);
    // Re-measure when the Kickstarter card is closed.
    const promo = document.querySelector('[data-buddy-promo="xr"]');
    if (promo) resize.observe(promo);
    reducedMotion.addEventListener("change", restart);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", refresh);
    document.addEventListener("visibilitychange", restart);

    return () => {
      stop();
      clearTimeout(delay);
      resize.disconnect();
      window.removeEventListener("load", start);
      reducedMotion.removeEventListener("change", restart);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", refresh);
      document.removeEventListener("visibilitychange", restart);
    };
  }, [board, launcherRef]);

  return (
    <div ref={hostRef} className="buddy-traveler">
      <canvas
        ref={canvasRef}
        width={CANVAS.w}
        height={CANVAS.h}
        style={{ left: -CANVAS.originX, top: -CANVAS.originY }}
        aria-hidden="true"
      />
      <button ref={hitRef} type="button" onClick={onOpen} tabIndex={-1} aria-hidden="true" />
    </div>
  );
}
