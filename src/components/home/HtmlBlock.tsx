"use client";

import { useEffect, useRef } from "react";

type Props = {
  /** Block markup (styles + HTML), rendered on the server so it is indexable. */
  markup: string;
  /** The block's own inline scripts, run once after the markup is in the page. */
  scripts: string[];
};

/**
 * Renders a self-contained HTML block (its own <style>, markup and scripts).
 * React does not run <script> tags inside dangerouslySetInnerHTML, so the
 * block's scripts are added after mount. Each block guards itself with
 * data-initialized, so a second run (React Strict Mode in dev) does nothing.
 */
export default function HtmlBlock({ markup, scripts }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const added = scripts.map((code) => {
      const el = document.createElement("script");
      el.textContent = code;
      host.appendChild(el);
      return el;
    });
    return () => added.forEach((el) => el.remove());
  }, [scripts]);

  return <div ref={ref} dangerouslySetInnerHTML={{ __html: markup }} />;
}
