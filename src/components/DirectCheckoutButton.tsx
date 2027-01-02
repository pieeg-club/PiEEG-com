"use client";

import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
import DirectCheckoutDrawer from "@/components/DirectCheckoutDrawer";
import {
  fetchClientLiveAvailability,
  isDirectCheckoutAvailable,
  type LiveAvailabilitySnapshot,
} from "@/lib/store-availability";

interface DirectCheckoutButtonProps {
  label?: string;
  primarySlug?: string;
  initialAddonSlug?: string;
  elecrowUrl?: string;
  className?: string;
}

export default function DirectCheckoutButton({
  label = "Buy Direct",
  primarySlug = "ironbci-32",
  initialAddonSlug,
  elecrowUrl,
  className = "",
}: DirectCheckoutButtonProps) {
  const [open, setOpen] = useState(false);
  const [liveSnapshot, setLiveSnapshot] = useState<LiveAvailabilitySnapshot | null>(null);

  useEffect(() => {
    let active = true;
    fetchClientLiveAvailability().then((snapshot) => {
      if (active && snapshot) setLiveSnapshot(snapshot);
    });
    return () => {
      active = false;
    };
  }, []);

  const available = isDirectCheckoutAvailable(primarySlug, liveSnapshot, initialAddonSlug);

  if (!available) {
    // Hide companion bundle CTAs when the primary board or addon is out of stock.
    if (initialAddonSlug) return null;

    return (
      <button
        type="button"
        disabled
        className={`${className} opacity-55 cursor-not-allowed pointer-events-none`}
      >
        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
        <span>Out of Stock</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className}
      >
        <CreditCard className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </button>

      <DirectCheckoutDrawer
        open={open}
        onClose={() => setOpen(false)}
        primarySlug={primarySlug}
        elecrowUrl={elecrowUrl}
        initialAddonSlug={initialAddonSlug}
      />
    </>
  );
}
