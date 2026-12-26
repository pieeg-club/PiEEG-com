"use client";

import { useEffect, useRef } from "react";
import { ScrollMotion, characterImage, drawBuddy, loadBuddy, restPose, thinkAmount } from "./buddy-character";
import type { BuddyBoard } from "./BuddyTraveler";

export type BuddyMood = "idle" | "thinking";

// Frames: 0 rest, 1 and 2 blink. His mouth never moves.
function faceAt(ms: number, mood: BuddyMood) {
  const blink = ms % (mood === "thinking" ? 2600 : 5140);
  if (blink < 1260 || blink >= 1460) return 0;
  return blink < 1327 || blink >= 1394 ? 1 : 2;
}

type Props = { board: BuddyBoard; mood: BuddyMood; portrait?: boolean };

/** Buddy while the chat is open: standing beside it, or his face in the header. */
export function BuddyActor({ board, mood, portrait = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const moodRef = useRef(mood);
  // How far his hand has moved to his chin. Only a real pending answer moves it.
  const thoughtRef = useRef({ pending: false, changed: 0, last: 0, value: 0 });

  useEffect(() => {
    moodRef.current = mood;
    const thought = thoughtRef.current;
    thought.pending = mood === "thinking";
    thought.changed = thought.last = performance.now();
  }, [mood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const layout = { center: 0, floor: 372, pin: { x: 0, y: 0 }, scale: 1 };
    const pose = new ScrollMotion().pose;
    const began = performance.now();
    let images: ReturnType<typeof loadBuddy> = null;
    let timer = 0;

    const draw = () => {
      clearTimeout(timer);
      if (document.hidden) return;
      const ms = performance.now() - began;
      const still = reducedMotion.matches;
      const face = still ? 0 : faceAt(ms, moodRef.current);
      let drawn = false;
      let moving = false;

      if (portrait) {
        const head = characterImage("head");
        if (head.complete && head.naturalWidth) {
          context.clearRect(0, 0, canvas.width, canvas.height);
          context.drawImage(head, (face % 4) * 200, Math.floor(face / 4) * 200, 200, 200, 0, 0, canvas.width, canvas.height);
          drawn = true;
        }
      } else {
        images ??= loadBuddy(board);
        if (images) {
          const thought = thinkAmount(thoughtRef.current, performance.now(), still);
          moving = !still && thought !== (thoughtRef.current.pending ? 1 : 0);
          drawBuddy(context, images, layout, { ...pose, thought, rest: still ? undefined : restPose(ms / 1000) }, false, face);
          drawn = true;
        }
      }

      if (!still || !drawn) timer = window.setTimeout(draw, portrait ? 60 : moving ? 16 : 33);
    };

    draw();
    document.addEventListener("visibilitychange", draw);
    reducedMotion.addEventListener("change", draw);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", draw);
      reducedMotion.removeEventListener("change", draw);
    };
  }, [board, portrait]);

  if (portrait) return <canvas ref={canvasRef} width={160} height={160} className="buddy-portrait" aria-hidden="true" />;

  return (
    <div className="buddy-actor" aria-hidden="true">
      <canvas ref={canvasRef} width={336} height={384} />
    </div>
  );
}
