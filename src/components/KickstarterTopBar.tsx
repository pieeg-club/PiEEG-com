"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import { PIEEG_XR_CAMPAIGN, pieegXrKickstarterUrl } from "@/lib/kickstarter";

const STORAGE_KEY = "pieeg-ks-xr-topbar-snooze-until";

export function KickstarterTopBar() {
  const pathname = usePathname() ?? "/";
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && Number(raw) > Date.now()) {
        setDismissed(true);
      }
    } catch {
      // Ignore storage access errors in restricted browsing modes
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now() + PIEEG_XR_CAMPAIGN.snoozeMs));
    } catch {
      // Ignore storage access errors
    }
  };

  if (dismissed) return null;

  const onXrPage =
    pathname === "/xr" ||
    pathname.startsWith("/xr/") ||
    pathname === "/hardware/pieeg-xr" ||
    pathname === "/hardware/xr-16" ||
    pathname === "/store/pieeg-xr" ||
    pathname === "/store/xr-16" ||
    pathname === "/store/ironbci-16";

  return (
    <div
      role="region"
      aria-label="PiEEG XR Kickstarter announcement"
      className="relative z-50 w-full border-b border-teal-500/25 bg-zinc-950 text-zinc-100 overflow-hidden"
    >
      {/* Subtle poster-matched radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_120%_at_50%_50%,rgba(45,212,191,0.12),transparent_70%)]"
      />

      <div className="relative mx-auto flex max-w-450 items-center justify-between gap-2 px-3 py-1.5 sm:py-2 sm:px-6 lg:px-10">
        {/* Left spacer on desktop so the announcement centers cleanly */}
        <div className="hidden lg:block w-7 shrink-0" aria-hidden="true" />

        {/* Main message + CTA — single row on mobile, centered on desktop */}
        <div className="flex flex-1 items-center justify-between sm:justify-start lg:justify-center gap-2 sm:gap-3 min-w-0 text-xs">
          {/* Mobile single-line link */}
          <a
            href={pieegXrKickstarterUrl("topbar_badge")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex sm:hidden items-center gap-2 min-w-0"
          >
            <span className="relative flex size-2 shrink-0">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal-300 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-teal-300" />
            </span>
            <span className="truncate font-medium text-zinc-100">
              <strong className="font-semibold text-white">PiEEG XR</strong>{" "}
              <span className="text-teal-300">Live on Kickstarter</span>
            </span>
          </a>

          {/* Desktop/tablet poster-style pill */}
          <a
            href={pieegXrKickstarterUrl("topbar_badge")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full border border-teal-400/70 bg-teal-400/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-teal-300 hover:bg-teal-400/15 transition-colors"
          >
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal-300 opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-teal-300" />
            </span>
            <span>Now Live on Kickstarter</span>
          </a>

          {/* Desktop/tablet copy */}
          <p className="hidden sm:block truncate text-zinc-200 leading-snug">
            <span className="font-semibold text-white">PiEEG XR</span>
            <span className="hidden md:inline text-zinc-300"> — Open-source neural face interface for VR</span>
            <span className="hidden lg:inline font-mono text-[11px] text-zinc-400">
              {" "}· {PIEEG_XR_CAMPAIGN.endsLabel}
            </span>
          </p>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={pieegXrKickstarterUrl("topbar_cta")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-teal-400 px-2.5 sm:px-3 py-1 text-[11px] font-bold text-zinc-950 shadow-xs shadow-teal-400/20 hover:bg-teal-300 transition-colors"
            >
              <span>Back Us</span>
              <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.25]" />
            </a>

            {!onXrPage && (
              <Link
                href="/xr"
                className="hidden lg:inline-flex items-center text-[11px] font-medium text-zinc-400 hover:text-white underline decoration-zinc-700 underline-offset-4 hover:decoration-teal-400 transition-colors"
              >
                Explore XR
              </Link>
            )}
          </div>
        </div>

        {/* Dismiss (3-day snooze) */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss Kickstarter announcement for 3 days"
          className="flex size-6 sm:size-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
