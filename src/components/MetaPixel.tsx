"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackMetaOutboundClick, trackMetaPageView } from "@/lib/meta-pixel";

const DISTRIBUTOR_DOMAINS: Array<{ host: string; distributor: string }> = [
  { host: "elecrow.com", distributor: "elecrow" },
  { host: "aliexpress.com", distributor: "aliexpress" },
  { host: "kickstarter.com", distributor: "kickstarter" },
];

function matchDistributor(href: string): string | null {
  try {
    const url = new URL(href);
    const hostname = url.hostname.toLowerCase();
    for (const entry of DISTRIBUTOR_DOMAINS) {
      if (hostname === entry.host || hostname.endsWith(`.${entry.host}`)) {
        return entry.distributor;
      }
    }
  } catch {
    // Ignore non-http or malformed links
  }
  return null;
}

function MetaPixelInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const query = searchParams?.toString();
    const currentUrl = query ? `${pathname}?${query}` : pathname;
    if (lastTrackedUrlRef.current === currentUrl) return;
    lastTrackedUrlRef.current = currentUrl;

    trackMetaPageView();
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || !link.href) return;

      const distributor = matchDistributor(link.href);
      if (!distributor) return;

      trackMetaOutboundClick({
        distributor,
        destinationUrl: link.href,
        linkText: link.textContent?.trim() || undefined,
      });
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
    };
  }, []);

  return null;
}

export default function MetaPixel() {
  return (
    <Suspense fallback={null}>
      <MetaPixelInner />
    </Suspense>
  );
}
