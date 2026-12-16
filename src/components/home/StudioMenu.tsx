"use client";

import { Brain, ChevronDown, FlaskConical } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const ITEMS = [
  {
    href: "https://pieeg-studio.fly.dev",
    title: "BioData Studio",
    desc: "MNE and MOABB together, in the browser",
    badge: null as string | null,
    Icon: FlaskConical,
    dark: false,
  },
  {
    href: "https://atlas.pieeg.com/",
    title: "Brain Atlas",
    desc: "Explore brain regions, fibre tracts & diffusion in 3D",
    badge: "3D",
    Icon: Brain,
    dark: true,
  },
];

/** Hero button: hover (desktop) or tap (phone) opens a choice of Studio or Brain Atlas. */
export default function StudioMenu({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const shown = open
    ? "visible opacity-100 translate-y-0"
    : "invisible opacity-0 -translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0";

  return (
    <div
      ref={ref}
      className={`group relative ${className}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        title="BioData Studio and Brain Atlas"
        className="relative flex w-full sm:w-auto justify-center shrink-0 items-center gap-2 h-12 whitespace-nowrap border border-zinc-200 dark:border-zinc-700 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm pl-4 pr-3.5 lg:pl-5 lg:pr-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100 shadow-2xs hover:bg-zinc-50 dark:hover:bg-zinc-800 group-hover:border-zinc-300 dark:group-hover:border-zinc-600 transition-colors duration-200 rounded-xl cursor-pointer"
      >
        <FlaskConical className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
        <span>BioData Studio</span>
        <span className="inline-flex items-center rounded-full bg-zinc-900 dark:bg-zinc-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white dark:text-zinc-900">
          New
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 transition-transform duration-200 group-hover:rotate-180 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* pt-2 bridges the gap so the menu stays open while the cursor moves down */}
      <div
        className={`absolute left-1/2 top-full z-50 w-80 -translate-x-1/2 pt-2 transition-all duration-200 ${shown}`}
      >
        <div className="flex flex-col gap-0.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-2 text-left shadow-[0_18px_40px_rgba(24,24,27,0.14)]">
          {ITEMS.map(({ href, title, desc, badge, Icon, dark }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-start gap-3 rounded-xl p-3 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:bg-zinc-100 dark:focus-visible:bg-zinc-800 outline-none transition-colors"
            >
              <span
                className={`flex h-9 w-9 flex-none items-center justify-center rounded-lg ${
                  dark
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  {title}
                  {badge && (
                    <span className="rounded-full bg-zinc-900 dark:bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold text-white dark:text-zinc-900">
                      {badge}
                    </span>
                  )}
                </span>
                <span className="text-[13px] font-normal leading-snug text-zinc-500 dark:text-zinc-400">{desc}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
