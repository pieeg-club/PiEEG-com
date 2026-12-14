"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import HardwareSelector from "@/components/HardwareSelector";

export default function HardwareSelectorButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 h-12 px-6 rounded-xl border border-zinc-900/20 dark:border-zinc-100/25 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:border-zinc-900 dark:hover:border-zinc-300 transition-colors duration-200 cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
        Find My Hardware
      </button>
      {open && <HardwareSelector onClose={() => setOpen(false)} />}
    </>
  );
}
