"use client";

/**
 * Software section of a store page: three tabs (PiEEG-server, desktop software, Python SDK).
 * In the desktop software tab the visitor clicks through real screenshots of the app.
 * Texts, commands and links are in src/lib/store-software.ts.
 */

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Image from "next/image";
import { ArrowRight, Check, Code2, Copy, Download, Globe, Monitor } from "lucide-react";
import type { AppOption, ServerOption, SoftwareStep, StoreSoftware } from "@/lib/store-software";

const PICTURE = "block w-full h-auto";
const SIZES = "(min-width: 1024px) 800px, 100vw";
const FRAME = "overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800";

const TABS = [
  { id: "server", Icon: Globe },
  { id: "app", Icon: Monitor },
  { id: "sdk", Icon: Code2 },
] as const;
type TabId = (typeof TABS)[number]["id"];

function CopyBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* no clipboard access: the text can still be selected */
    }
  };
  return (
    <div className="mt-2 rounded-xl bg-zinc-900 text-zinc-100 border border-zinc-800">
      <div className="flex justify-end border-b border-zinc-800 px-1.5 py-1">
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-zinc-200 hover:bg-zinc-700 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="whitespace-pre-wrap wrap-anywhere p-3 text-[13px] leading-relaxed font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function StepNumber({ n, active = true }: { n: number; active?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`w-8 h-8 shrink-0 rounded-full text-sm font-bold flex items-center justify-center transition-colors ${
        active
          ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900"
          : "bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
      }`}
    >
      {n}
    </span>
  );
}

function StepList({ steps }: { steps: SoftwareStep[] }) {
  return (
    <ol className="space-y-5">
      {steps.map((s, i) => (
        <li key={s.title} className="flex gap-4">
          <StepNumber n={i + 1} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{s.title}</p>
            <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">{s.text}</p>
            {s.code && <CopyBlock code={s.code} />}
          </div>
        </li>
      ))}
    </ol>
  );
}

function GuideLink({ link }: { link: { label: string; url: string } }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-zinc-300 dark:border-zinc-700 text-sm font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
    >
      {link.label}
      <ArrowRight className="w-4 h-4" aria-hidden="true" />
    </a>
  );
}

const Caption = ({ children }: { children: ReactNode }) => (
  <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{children}</p>
);

const About = ({ children }: { children: ReactNode }) => (
  <p className="mb-6 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{children}</p>
);

function ServerPanel({ option, live }: { option: ServerOption; live: StoreSoftware["live"] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8">
        <div className={FRAME}>
          <div className="flex items-center gap-2 px-3 py-2 bg-zinc-100 dark:bg-zinc-800">
            <Globe className="w-4 h-4 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
            <span className="min-w-0 truncate text-xs font-mono text-zinc-700 dark:text-zinc-300">{option.address}</span>
          </div>
          <Image src={live.src} alt={live.alt} width={1920} height={1200} sizes={SIZES} className={PICTURE} />
        </div>
        <Caption>Real screenshot of the dashboard with a simulated signal.</Caption>
      </div>
      <div className="lg:col-span-4 min-w-0">
        <About>{option.about}</About>
        <StepList steps={option.steps} />
        <div className="mt-6">
          <GuideLink link={option.link} />
        </div>
      </div>
    </div>
  );
}

function AppPanel({ option, start, live }: { option: AppOption } & Pick<StoreSoftware, "start" | "live">) {
  const [step, setStep] = useState(0);
  const { steps, download } = option;
  const last = steps.length - 1;
  const spot = steps[step].spot;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8">
        <div className={`relative ${FRAME}`}>
          <Image src={start.src} alt={start.alt} width={1920} height={1200} sizes={SIZES} className={PICTURE} />
          <Image
            src={live.src}
            alt={step === last ? live.alt : ""}
            aria-hidden={step !== last}
            width={1920}
            height={1200}
            sizes={SIZES}
            className={`${PICTURE} absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none ${
              step === last ? "opacity-100" : "opacity-0"
            }`}
          />
          {spot && (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              aria-label={`${steps[step].title}, then go to the next step`}
              className="absolute rounded-lg border-[3px] border-amber-400 bg-amber-400/10 hover:bg-amber-400/25 transition-colors cursor-pointer"
              style={{
                left: `${((spot.x - 4) / 960) * 100}%`,
                top: `${((spot.y - 4) / 600) * 100}%`,
                width: `${((spot.w + 8) / 960) * 100}%`,
                height: `${((spot.h + 8) / 600) * 100}%`,
              }}
            >
              <span
                aria-hidden="true"
                className="absolute -top-3 -right-3 w-7 h-7 rounded-full bg-amber-400 text-black text-sm font-bold hidden sm:flex items-center justify-center"
              >
                {step + 1}
              </span>
            </button>
          )}
        </div>
        <Caption>
          {spot ? "Click the yellow frame to go on. " : ""}Real screenshots with a simulated signal.
        </Caption>
      </div>

      <div className="lg:col-span-4 min-w-0">
        <About>{option.about}</About>
        <ol className="space-y-1 -mx-3">
          {steps.map((s, i) => (
            <li key={s.title}>
              <button
                type="button"
                onClick={() => setStep(i)}
                aria-current={i === step ? "step" : undefined}
                className={`w-full flex gap-4 p-3 rounded-2xl text-left transition-colors cursor-pointer ${
                  i === step ? "bg-zinc-200/70 dark:bg-zinc-800" : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
                }`}
              >
                <StepNumber n={i + 1} active={i === step} />
                <span>
                  <span className="block text-sm font-bold text-zinc-900 dark:text-zinc-100">{s.title}</span>
                  <span className="block mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">{s.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => setStep(step === last ? 0 : step + 1)}
          className="mt-3 text-sm font-bold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
        >
          {step === last ? "Start again" : "Next step"}
        </button>
        <div className="mt-6 space-y-3">
          {download && (
            <div>
              <a
                href={download.url}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-bold hover:opacity-90 transition-opacity"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                {download.label}
              </a>
              <p className="mt-2 text-xs text-center text-zinc-500 dark:text-zinc-400">{download.note}</p>
            </div>
          )}
          <GuideLink link={option.link} />
        </div>
      </div>
    </div>
  );
}

export default function StoreSoftwareSection({ product, software }: { product: string; software: StoreSoftware }) {
  const [tab, setTab] = useState<TabId>("server");
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const { server, app, sdk, start, live, note } = software;

  const onKeyDown = (e: KeyboardEvent) => {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const i = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(i + move + TABS.length) % TABS.length].id;
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      id="software"
      className="scroll-mt-28 py-14 bg-zinc-50/80 dark:bg-zinc-900/30 border-b border-zinc-200 dark:border-zinc-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
          Software for {product}.
        </h2>
        <p className="mt-2 mb-6 text-sm text-zinc-600 dark:text-zinc-400">
          Free and open source. There are three ways to use the board. Click one to see how it works.
        </p>

        <div role="tablist" aria-label={`Software for ${product}`} onKeyDown={onKeyDown} className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
          {TABS.map(({ id, Icon }, i) => {
            const on = id === tab;
            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[id] = el;
                }}
                type="button"
                role="tab"
                id={`software-tab-${id}`}
                aria-selected={on}
                aria-controls={`software-panel-${id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setTab(id)}
                className={`flex items-center gap-4 p-4 sm:p-5 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                  on
                    ? "border-cyan-500 bg-white dark:bg-zinc-950"
                    : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-400 dark:hover:border-zinc-600"
                }`}
              >
                <span
                  className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors ${
                    on ? "bg-cyan-500 text-black" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-base font-bold text-zinc-900 dark:text-white">
                    {i + 1}. {software[id].name}
                  </span>
                  <span className="block mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">{software[id].bestFor}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div role="tabpanel" id="software-panel-server" aria-labelledby="software-tab-server" hidden={tab !== "server"}>
          <ServerPanel option={server} live={live} />
        </div>
        <div role="tabpanel" id="software-panel-app" aria-labelledby="software-tab-app" hidden={tab !== "app"}>
          <AppPanel option={app} start={start} live={live} />
        </div>
        <div role="tabpanel" id="software-panel-sdk" aria-labelledby="software-tab-sdk" hidden={tab !== "sdk"}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 min-w-0">
              <StepList steps={sdk.steps} />
            </div>
            <div className="lg:col-span-4">
              <About>{sdk.about}</About>
              <GuideLink link={sdk.link} />
            </div>
          </div>
        </div>

        <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">{note}</p>
      </div>
    </section>
  );
}
