"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** The setup guide used to be on this page. Old links to it, like #easyexg-guide, now open the guide itself. */
export function GuideMoved({ guide }: { guide: string }) {
  const router = useRouter();
  useEffect(() => {
    if (/-guide$/.test(window.location.hash)) router.replace(guide);
  }, [guide, router]);
  return null;
}
