"use client";

import { useState } from "react";
import type { Study } from "@/lib/shop/flagships";

const HEAD: [string, number, number][] = [
  ["Fp1", 133, 64], ["Fp2", 207, 64], ["AF3", 126, 94], ["AF4", 214, 94], ["F7", 74, 108], ["F3", 122, 125], ["Fz", 170, 125],
  ["F4", 218, 125], ["F8", 266, 108], ["FC5", 91, 152], ["FC1", 144, 152], ["FC2", 196, 152], ["FC6", 249, 152], ["T7", 51, 178],
  ["C3", 111, 178], ["Cz", 170, 178], ["C4", 229, 178], ["T8", 289, 178], ["CP5", 91, 204], ["CP1", 144, 204], ["CP2", 196, 204],
  ["CP6", 249, 204], ["P7", 74, 248], ["P3", 122, 231], ["Pz", 170, 231], ["P4", 218, 231], ["P8", 266, 248], ["PO3", 126, 262],
  ["PO4", 214, 262], ["O1", 133, 292], ["Oz", 170, 297], ["O2", 207, 292],
];
const ARM: [number, number][] = [
  [88, 64], [109, 66], [130, 67], [151, 68], [172, 70], [193, 72], [214, 73], [235, 74],
  [88, 98], [109, 96], [130, 95], [151, 94], [172, 92], [193, 90], [214, 89], [235, 88],
];

function Head({ used }: { used: string[] }) {
  return (
    <svg viewBox="0 0 340 350" role="img" aria-label={`Head seen from above. Electrodes used: ${used.join(", ")}`} className="h-auto w-full max-w-[290px] lg:max-w-[460px]">
      <g fill="none" stroke="#8f877e" strokeWidth="1.5">
        <path d="M150 24 L170 2 L190 24" />
        <path d="M16 152 q-14 4 -12 28 q2 24 12 24 M324 152 q14 4 12 28 q-2 24 -12 24" />
        <circle cx="170" cy="180" r="157" />
      </g>
      {HEAD.map(([name, x, y]) => {
        const on = used.includes(name);
        return (
          <g key={name}>
            <circle cx={x} cy={y} r="7" fill={on ? "#ffd400" : "#4a4f58"} />
            <text x={x} y={y + 17} textAnchor="middle" fontSize="9.5" fill={on ? "#ffffff" : "#a29c95"}>
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Forearm() {
  return (
    <svg viewBox="0 0 340 170" role="img" aria-label="Sixteen electrodes around a forearm" className="h-auto w-full max-w-[290px] lg:max-w-[460px]">
      <g fill="none" stroke="#8f877e" strokeWidth="1.5">
        <path d="M4 30 C70 18 150 34 250 52 C270 44 300 40 332 48" />
        <path d="M4 138 C70 146 150 130 250 112 C270 122 300 126 332 118" />
        <path d="M332 48 q8 35 0 70" />
      </g>
      {ARM.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="7" fill="#ffd400" />
      ))}
    </svg>
  );
}

export function StudySection({ intro, study }: { intro: string; study: Study[] }) {
  const [current, setCurrent] = useState(0);
  const use = study[current];
  return (
    <section aria-labelledby="study-title" className="mt-12 overflow-hidden bg-shop-ink text-white lg:mt-[72px]">
      <div className="mx-auto max-w-[1376px] px-4 py-12 lg:px-8 lg:py-[88px]">
        <h2 id="study-title" className="text-[34px] leading-[38px] font-semibold tracking-[-0.025em] text-balance lg:text-[56px] lg:leading-[60px]">
          What will you study?
        </h2>
        <p className="mt-2.5 text-[17px] leading-[26px] text-shop-ondark lg:mt-3 lg:text-xl lg:leading-[30px]">{intro}</p>
        <div className="on-dark shop-row -mx-4 mt-5 gap-2 scroll-px-4 px-4 py-1 lg:mx-0 lg:mt-7 lg:flex-wrap lg:gap-2.5 lg:overflow-visible lg:px-0">
          {study.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
              className={`min-h-[46px] shrink-0 snap-start rounded-full border px-[18px] text-base font-semibold whitespace-nowrap ${
                i === current ? "border-shop-signal bg-shop-signal text-shop-ink" : "border-[#6f6860] text-white hover:border-white"
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>
        <div className="mt-7 grid items-center gap-6 lg:mt-9 lg:grid-cols-2 lg:gap-16">
          <div aria-live="polite" className="min-h-[196px] lg:min-h-0">
            <h3 className="mb-3 text-[26px] leading-[31px] font-semibold tracking-[-0.02em] lg:text-[40px] lg:leading-[46px]">{use.title}</h3>
            <p className="max-w-[480px] text-[17px] leading-[26px] text-shop-ondark lg:text-xl lg:leading-[30px]">{use.text}</p>
            <p className="mt-4 text-base leading-6 font-semibold lg:mt-[18px]">{use.tools.join(" · ")}</p>
          </div>
          <div className="flex min-h-[300px] items-center justify-center lg:min-h-[474px]">
            {use.electrodes === "forearm" ? <Forearm /> : <Head used={use.electrodes} />}
          </div>
        </div>
      </div>
    </section>
  );
}
