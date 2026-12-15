"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import DirectCheckoutDrawer from "@/components/DirectCheckoutDrawer";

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
