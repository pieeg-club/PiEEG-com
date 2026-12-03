"use client";

import { useEffect, useRef, useState } from "react";

/* Shows the static PiEEG XR page (public/xr/campaign/index.html) inside the
   site's header and footer, and keeps the frame as tall as the page so
   visitors scroll the site normally. Same origin, so we can measure it. */
export default function CampaignFrame() {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(9000);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let observer: ResizeObserver | null = null;

    const measure = () => {
      const doc = frame.contentDocument;
      if (doc?.body) setHeight(Math.ceil(doc.body.scrollHeight));
    };
    const attach = () => {
      const doc = frame.contentDocument;
      if (!doc?.body) return;
      measure();
      observer?.disconnect();
      observer = new ResizeObserver(measure);
      observer.observe(doc.body);
    };

    frame.addEventListener("load", attach);
    if (frame.contentDocument?.readyState === "complete") attach();
    const timer = window.setInterval(measure, 1500);

    return () => {
      frame.removeEventListener("load", attach);
      observer?.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <iframe
      ref={ref}
      src="/xr/campaign/index.html"
      title="PiEEG XR campaign"
      style={{ display: "block", width: "100%", height, border: 0 }}
      allow="fullscreen"
    />
  );
}
