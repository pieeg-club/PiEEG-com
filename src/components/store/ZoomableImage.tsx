"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import { ZoomIn } from "lucide-react";

/** Gallery images that are diagrams (pinouts, board overviews, drawings) get a hover magnifier. */
const SCHEMATIC_RE =
  /(board-overview|dimensions|pinout|annotated|how-it-works|electrode-map|kit-overview|ironbci16-electrodes)/i;

export function isSchematicImage(src: string): boolean {
  return SCHEMATIC_RE.test(src);
}

const ZOOM = 2.6;

export function ZoomableImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [active, setActive] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  const track = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    setOrigin(`${Math.min(100, Math.max(0, x))}% ${Math.min(100, Math.max(0, y))}%`);
  };

  return (
    <div
      className={`absolute inset-0 flex items-center justify-center p-8 sm:p-12 ${
        active ? "cursor-zoom-out" : "cursor-zoom-in"
      }`}
      onMouseEnter={(e) => {
        track(e);
        setActive(true);
      }}
      onMouseMove={track}
      onMouseLeave={() => setActive(false)}
      onClick={(e) => {
        track(e);
        setActive((v) => !v);
      }}
    >
      <Image
        src={src}
        alt={alt}
        width={1600}
        height={1200}
        priority
        unoptimized
        draggable={false}
        style={{
          transform: active ? `scale(${ZOOM})` : "scale(1)",
          transformOrigin: origin,
        }}
        className={`${className ?? ""} select-none transition-transform duration-200 ease-out`}
      />
      <span
        className={`absolute right-3 top-3 z-20 inline-flex items-center gap-1 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white/90 dark:bg-zinc-900/90 px-2.5 py-1 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 shadow-sm transition-opacity ${
          active ? "opacity-0" : "opacity-100"
        }`}
      >
        <ZoomIn className="w-3 h-3" />
        <span className="hidden sm:inline">Hover to zoom</span>
        <span className="sm:hidden">Tap to zoom</span>
      </span>
    </div>
  );
}
