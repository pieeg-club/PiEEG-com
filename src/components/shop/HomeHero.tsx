"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { money } from "@/lib/shop/pricing";
import { getShopProduct } from "@/lib/shop/products";
import { cents } from "@/lib/shop/sets";
import { BTN, ChevronIcon, Cover, Pic } from "./ui";

const ROW_ORDER = [
  "ironbci-32", "pieeg-16", "pieeg", "pieeg-24", "octopus-16", "ironbci", "ironbci-16", "octobio-kit", "pieeg-xr", "xr-16",
  "32ch-wet-cap", "16ch-cap", "8ch-dry-cap", "8ch-wet-cap", "emg-kit", "conductive-gel", "microbci", "jneeg", "ardeeg",
  "easyexg", "ironbci-32-enclosure", "pieeg-pi5-enclosure", "octopus-16-enclosure", "ironbci-128", "neuroscience-kit",
  "aura-emg", "octopus-headband",
];
const ROW = ROW_ORDER.map(getShopProduct);
const ANNOUNCED = new Set(["ironbci-128", "neuroscience-kit", "aura-emg", "octopus-headband"]);

const SLIDES = [
  { slug: "ironbci-32", name: "IronBCI-32", title: "Body signals, live on your laptop." },
  { slug: "pieeg-16", name: "PiEEG-16", title: "Your Raspberry Pi can read your body." },
];

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The two big pictures and the row of all products. They move together, and stop together. */
export function HomeHero() {
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const row = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const waitUntil = useRef(0);

  const slideRow = useCallback((direction: 1 | -1, count?: number) => {
    const el = row.current;
    const [first, second] = el ? (Array.from(el.children) as HTMLElement[]) : [];
    if (!el || !second) return;
    const width = second.offsetLeft - first.offsetLeft;
    const end = el.scrollWidth - el.clientWidth;
    const at = el.scrollLeft;
    const step = width * (count ?? Math.max(1, Math.floor(el.clientWidth / width)));
    const left = direction > 0 ? (at >= end - 4 ? 0 : Math.min(end, at + step)) : at <= 4 ? end : Math.max(0, at - step);
    el.scrollTo({ left, behavior: reducedMotion() ? "instant" : "smooth" });
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      if (query.matches) setPlaying(false);
    };
    stop();
    query.addEventListener("change", stop);
    return () => query.removeEventListener("change", stop);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let seconds = 0;
    const timer = setInterval(() => {
      if (held.current || Date.now() < waitUntil.current || document.hidden) return;
      seconds += 1;
      if (seconds % 3 === 0) slideRow(1, 2);
      if (seconds % 6 === 0) setSlide((s) => (s ? 0 : 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [playing, slideRow]);

  const wait = (ms: number) => {
    waitUntil.current = Date.now() + ms;
  };
  const hold = {
    onMouseEnter: () => {
      held.current = true;
    },
    onMouseLeave: () => {
      held.current = false;
    },
    // Only keyboard focus holds: after a click or a tap the focus stays, and nothing would ever move again
    onFocus: (event: React.FocusEvent) => {
      if (event.target.matches(":focus-visible")) held.current = true;
    },
    onBlur: () => {
      held.current = false;
    },
    onTouchStart: () => {
      held.current = false;
      wait(12000);
    },
  };

  return (
    <>
      <section aria-label="Featured" {...hold} className="on-dark relative h-[560px] overflow-hidden bg-shop-ink text-white md:h-[620px]">
        {SLIDES.map((s, i) => (
          <div
            key={s.slug}
            inert={i !== slide}
            className={`absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none ${i === slide ? "opacity-100" : "opacity-0"}`}
          >
            {i === 0 ? (
              <>
                <div className="absolute inset-0 md:hidden">
                  <Cover file="scene-cap.jpg" alt="A student wearing an EEG cap" sizes="100vw" position="60% 0" preload />
                </div>
                <div className="absolute -top-[30px] right-0 hidden h-[700px] w-[66%] min-w-[860px] md:block">
                  <Cover file="scene-student.jpg" alt="A student wearing an EEG cap, her signals on the laptop in front of her" sizes="66vw" position="50% 20%" preload />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(23,18,15,0)_38%,rgba(23,18,15,0.94)_72%)] md:bg-[linear-gradient(90deg,#17120f_34%,rgba(23,18,15,0.55)_46%,rgba(23,18,15,0)_60%)]" />
              </>
            ) : (
              <>
                <div className="absolute inset-0 md:left-auto md:w-[66%]">
                  <Cover file="scene-desk-blur.jpg" sizes="(min-width: 768px) 66vw, 100vw" />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(23,18,15,0.1)_30%,rgba(23,18,15,0.94)_72%)] md:bg-[linear-gradient(90deg,#17120f_34%,rgba(23,18,15,0.55)_46%,rgba(23,18,15,0.1)_60%)]" />
                <Pic
                  file="board-pieeg-16.png"
                  alt="PiEEG-16 on a Raspberry Pi"
                  sizes="(min-width: 768px) 580px, 326px"
                  className="absolute top-10 left-1/2 h-auto w-[326px] max-w-[84%] -translate-x-1/2 drop-shadow-[0_20px_26px_rgba(0,0,0,0.5)] md:top-24 md:right-[7%] md:left-auto md:w-[40vw] md:max-w-[580px] md:translate-x-0"
                />
              </>
            )}
            <div className="absolute right-5 bottom-[58px] left-5 md:top-[158px] md:right-auto md:bottom-auto md:left-[max(32px,calc(50%-656px))] md:w-[560px] md:max-w-[calc(100%-64px)]">
              <p className="mb-2 text-base leading-[26px] font-medium md:text-xl">{s.name}</p>
              {/* One main heading per page */}
              <Title
                as={i === 0 ? "h1" : "p"}
                className="mb-[18px] text-[38px] leading-[41px] font-semibold tracking-[-0.035em] text-balance md:mb-7 md:text-[64px] md:leading-[66px]"
              >
                {s.title}
              </Title>
              <p className="-mt-2 mb-[18px] text-[17px] leading-7 md:-mt-3.5 md:mb-7 md:text-[21px]">Brain, muscles, heart and eyes.</p>
              <div className="flex items-center gap-[18px]">
                <Link href={`/store/${s.slug}`} aria-label={`Buy ${s.name}`} className={`${BTN.buyOnDark} min-h-[46px] px-[34px] text-base`}>
                  Buy
                </Link>
                <span className="text-[17px] font-medium">From {money(cents(s.slug))}</span>
              </div>
            </div>
          </div>
        ))}

        <div className="absolute inset-x-0 bottom-1.5 flex justify-center md:bottom-2">
          {SLIDES.map((s, i) => (
            <button
              key={s.slug}
              type="button"
              aria-label={`Show ${s.name}`}
              aria-pressed={i === slide}
              onClick={() => {
                wait(15000);
                setSlide(i);
              }}
              className="h-11 px-1"
            >
              <span className={`block h-[5px] rounded-[3px] ${i === slide ? "w-10 bg-white" : "w-5 bg-white/45"}`} />
            </button>
          ))}
          <button
            type="button"
            aria-label={playing ? "Stop the movement" : "Start the movement"}
            onClick={() => setPlaying(!playing)}
            className="flex size-11 items-center justify-center"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="#fff" aria-hidden="true">
              <path d={playing ? "M2 1h4v12H2zM8 1h4v12H8z" : "M3 1l10 6-10 6z"} />
            </svg>
          </button>
        </div>
      </section>

      <nav aria-label="All products" {...hold} className="bg-white">
        <div className="mx-auto flex max-w-[1376px] items-center gap-4 pt-[18px] pb-5 md:px-8 md:pt-6 md:pb-[26px]">
          <RowButton left onClick={() => slideRow(-1)} />
          <div ref={row} className="shop-row min-w-0 flex-1 gap-1 scroll-px-3 px-3 md:gap-2 md:scroll-px-0 md:px-0">
            {ROW.map((p) => (
              <Link
                key={p.slug}
                href={`/store/${p.slug}`}
                className="flex shrink-0 basis-[104px] snap-start flex-col items-center gap-2 rounded-lg text-center text-sm leading-[19px] -outline-offset-2 md:basis-[132px] md:text-[15px]"
              >
                <span className="flex h-[66px] items-center">
                  <Pic file={p.image} sizes="82px" className="h-auto max-h-16 w-auto max-w-[82px]" />
                </span>
                <span>
                  {p.name}
                  {ANNOUNCED.has(p.slug) && <span className="block text-[13px] leading-[18px] text-shop-soft">Very soon</span>}
                </span>
              </Link>
            ))}
          </div>
          <RowButton onClick={() => slideRow(1)} />
        </div>
      </nav>
    </>
  );
}

function Title({ as: Tag, ...props }: { as: "h1" | "p"; className: string; children: React.ReactNode }) {
  return <Tag {...props} />;
}

function RowButton({ left, onClick }: { left?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={left ? "Previous products" : "More products"}
      onClick={onClick}
      className="hidden size-11 shrink-0 items-center justify-center rounded-full border border-shop-field bg-white md:flex"
    >
      <ChevronIcon left={left} />
    </button>
  );
}
