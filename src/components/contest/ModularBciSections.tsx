import { ArrowRight, Boxes, ExternalLink, Info } from "lucide-react";

const RULES = [
  {
    num: "01",
    title: "Make it interchangeable",
    text: "Use one standardized headset-side dock with board-specific plates, cartridges or housings. A four-hole M3 pattern is an example; a dovetail, rails or a positive-lock latch could also work.",
  },
  {
    num: "02",
    title: "Allow real board volume",
    text: "Leave room for PCB footprint, Raspberry Pi or controller, battery, connector access, insulation, ventilation and bend radius for the cable bundle. Do not assume every BCI is small.",
  },
  {
    num: "03",
    title: "Show a real swap",
    text: "Demonstrate a minimum of two distinct board modules on the same headset; keep electrode holders and head-sizing adjustment in place. A simple 3D exploded view or short animation is welcome.",
  },
];

const BOARDS = [
  {
    name: "PiEEG-8",
    type: "8 channels",
    img: "/products/pieeg-8/pieeg8-3d-thumb.png",
    original: "/products/pieeg-clean.png",
    text: "Raspberry Pi shield; allow clearance for the Raspberry Pi host, enclosure and portable power.",
  },
  {
    name: "PiEEG-16",
    type: "16 channels",
    img: "/products/pieeg-16/pieeg16-3d-thumb.png",
    original: "/products/pieeg-16.png",
    text: "Another shield configuration. Keep the frame compatible through an electronics-specific module.",
  },
  {
    name: "IronBCI",
    type: "8 channels · wireless",
    img: "/products/ironbci-8/ironbci8-3d-thumb.png",
    original: "/products/ironbci-top.png",
    text: "Wearable electronics reference: smaller board footprint, different connectors and battery requirements.",
  },
  {
    name: "IronBCI-32",
    type: "32 channels",
    img: "/products/ironbci-32/ironbci32-3d-thumb.png",
    original: "/products/ironbci-32-main.png",
    text: "Higher-channel-count electronics require different wiring volume, mounting and accessible connections.",
  },
];

const MODULE_SIZES = [
  { label: "Compact", note: "Wireless controller", h: "h-4" },
  { label: "Medium", note: "Board + battery", h: "h-6" },
  { label: "Large", note: "Pi + shield + power", h: "h-8" },
];

function FrameArt() {
  const pads = [
    [14, 66],
    [36, 26],
    [80, 14],
    [124, 26],
    [146, 66],
    [80, 86],
  ];
  return (
    <svg viewBox="0 0 160 104" className="w-36 h-auto" aria-hidden="true">
      <path
        d="M14 92 C14 20 146 20 146 92"
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        className="stroke-slate-400 dark:stroke-slate-500"
      />
      <path
        d="M36 88 C40 34 120 34 124 88"
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        className="stroke-cyan-200 dark:stroke-cyan-800"
      />
      <path
        d="M80 14 C60 40 60 70 80 88"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        className="stroke-slate-300 dark:stroke-slate-600"
      />
      {pads.map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r="7"
          strokeWidth="2.5"
          className="fill-cyan-400 stroke-white dark:stroke-zinc-900"
        />
      ))}
    </svg>
  );
}

function DockArt() {
  return (
    <svg viewBox="0 0 130 100" className="w-32 h-auto" aria-hidden="true">
      <g transform="rotate(-8 65 50)">
        <rect
          x="14"
          y="18"
          width="102"
          height="64"
          rx="13"
          strokeWidth="9"
          className="fill-cyan-50 stroke-slate-500 dark:fill-cyan-950/60 dark:stroke-slate-400"
        />
        {[
          [30, 34],
          [100, 34],
          [30, 66],
          [100, 66],
        ].map(([x, y]) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r="6"
            strokeWidth="3"
            className="fill-cyan-100 stroke-cyan-600"
          />
        ))}
      </g>
    </svg>
  );
}

function Arrow({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center text-cyan-600 dark:text-cyan-400">
      <ArrowRight className="w-7 h-7 rotate-90 md:rotate-0" />
      <span className="hidden md:block mt-2 text-[10px] text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
    </div>
  );
}

export function ModularBciSection() {
  return (
    <section
      id="modular-bci"
      aria-labelledby="module-heading"
      className="py-16 border-b border-zinc-200 dark:border-zinc-800 bg-linear-to-br from-cyan-50/40 via-white to-slate-50 dark:from-cyan-950/10 dark:via-zinc-950 dark:to-zinc-900/40"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
            <Boxes className="w-3.5 h-3.5" />
            <span>Universal BCI Mounting · Core Challenge</span>
          </div>
          <h2
            id="module-heading"
            className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4"
          >
            The headset stays.{" "}
            <span className="text-cyan-600 dark:text-cyan-400">
              The BCI changes.
            </span>
          </h2>
          <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            A single headset should work with very different EEG electronics.
            The goal is{" "}
            <strong className="text-zinc-900 dark:text-zinc-100">not</strong> to
            fit everything into a tiny fixed box. Create a reliable common
            interface so makers can exchange a{" "}
            <strong className="text-zinc-900 dark:text-zinc-100">
              board-specific enclosure or cartridge
            </strong>{" "}
            while keeping the frame, dry electrodes and headset fit unchanged.
          </p>
        </div>

        {/* System diagram */}
        <div
          role="img"
          aria-label="One reusable headset frame connects through a common docking interface to interchangeable compact, medium and larger BCI enclosures"
          className="grid gap-3 items-center md:grid-cols-[1.25fr_.35fr_.9fr_.35fr_1.1fr] rounded-3xl border border-cyan-200/80 dark:border-cyan-900/70 bg-linear-to-r from-cyan-50/80 to-white dark:from-cyan-950/30 dark:to-zinc-900/60 px-5 py-8 shadow-sm"
        >
          <div className="flex flex-col items-center text-center gap-1.5">
            <FrameArt />
            <strong className="text-sm">01 · One headset frame</strong>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Head fit + 8–32 electrode positions
            </span>
          </div>
          <Arrow label="universal dock" />
          <div className="flex flex-col items-center text-center gap-1.5">
            <DockArt />
            <strong className="text-sm">02 · Common interface</strong>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Proposed plate, latch or slide mount
            </span>
          </div>
          <Arrow label="exchange module" />
          <div className="flex flex-col gap-2 w-full max-w-[230px] mx-auto">
            {MODULE_SIZES.map((m) => (
              <div
                key={m.label}
                className="flex items-center gap-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 shadow-sm"
              >
                <span
                  className={`w-9 ${m.h} rounded-md border-[3px] border-slate-400 bg-cyan-100 dark:bg-cyan-900/50 shrink-0`}
                />
                <span>
                  <strong className="block text-xs">{m.label}</strong>
                  <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                    {m.note}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Three rules */}
        <div className="grid gap-4 md:grid-cols-3 mt-6 mb-14">
          {RULES.map((r) => (
            <article
              key={r.num}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6"
            >
              <span className="block text-xs font-extrabold tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">
                {r.num}
              </span>
              <h3 className="text-base font-bold mb-2">{r.title}</h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {r.text}
              </p>
            </article>
          ))}
        </div>

        {/* Reference hardware */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-5">
          <div className="max-w-3xl">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              Reference Hardware · Real PiEEG Projects
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2 mb-2">
              Different electronics. One mechanical idea.
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Official PiEEG board previews and the open-source IronBCI 3D
              headset model. These are design references, not pre-approved
              drop-in compatible modules.
            </p>
          </div>
          <a
            href="https://github.com/pieeg-club/PiEEG-com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
          >
            View source repository <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BOARDS.map((b) => (
            <article
              key={b.name}
              className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70"
            >
              <div className="relative h-44 p-4 bg-linear-to-br from-white to-slate-100 dark:from-zinc-900 dark:to-zinc-800/70">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.img}
                  alt={`${b.name} 3D board preview`}
                  loading="lazy"
                  className="w-full h-full object-contain"
                />
                <span className="absolute left-2.5 bottom-2.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white/90 dark:bg-zinc-900/90 px-2 py-0.5 text-[9px] font-bold tracking-wider text-zinc-500">
                  3D PREVIEW
                </span>
              </div>
              <div className="flex flex-col flex-1 p-4">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  {b.type}
                </div>
                <h4 className="text-lg font-bold mt-1 mb-2">{b.name}</h4>
                <p className="flex-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {b.text}
                </p>
                <a
                  href={b.original}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  View original image ↗
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* IronBCI 3D model */}
        <div className="grid md:grid-cols-[37%_63%] mt-5 overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60">
          <div className="grid place-items-center min-h-[220px] bg-slate-200/70 dark:bg-zinc-800 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/community/thingiverse-contest/ironbci-headset-3d-model.webp"
              alt="IronBCI 3D-printable headset model in CAD"
              loading="lazy"
              className="w-full max-h-[260px] object-contain"
            />
          </div>
          <div className="p-6 sm:p-8">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              Open-Source 3D Reference
            </div>
            <h3 className="text-2xl font-bold tracking-tight mt-2 mb-3">
              IronBCI headset: actual 3D model
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              A screenshot of the real IronBCI printable headset model, not an
              AI concept. Use it as a reference for frame construction,
              attachment ideas and possible adapters.
            </p>
            <div className="flex flex-wrap gap-4 mt-5 text-sm font-semibold">
              <a
                href="https://github.com/pieeg-club/ironbci_3D_EEG_Printable_Headset"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-600 dark:text-cyan-400 hover:underline"
              >
                Explore 3D model project ↗
              </a>
              <a
                href="https://github.com/pieeg-club/PiEEG-com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-600 dark:text-cyan-400 hover:underline"
              >
                PiEEG board image repository ↗
              </a>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-cyan-200 dark:border-cyan-900 bg-cyan-50/80 dark:bg-cyan-950/30 p-5 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <Info className="w-4 h-4 mt-0.5 shrink-0 text-cyan-600 dark:text-cyan-400" />
          <p>
            <strong className="text-cyan-900 dark:text-cyan-200">
              For contest entries:
            </strong>{" "}
            Propose a repeatable mounting interface and demonstrate a quick swap
            with at least two board-specific enclosures. No single universal BCI
            housing size is mandated. All electronics should be securely
            enclosed and mechanically supported, and battery-powered wearables
            should remain electrically isolated from mains-connected equipment
            during use.
          </p>
        </div>
      </div>
    </section>
  );
}

type HwRef = {
  id: string;
  label: string;
  title: string;
  intro: string;
  points: { title: string; text: string }[];
  guide: string;
  img: string;
  imgAlt: string;
  alt?: boolean;
};

const KIT = "https://www.elecrow.com/cap-eeg-kit-16-channels.html";

const HW_REFS: HwRef[] = [
  {
    id: "dry-electrodes",
    label: "Hardware Reference · 01",
    title: "Standard dry Ag/AgCl electrodes",
    intro:
      "Design your headset for standard dry silver/silver chloride (Ag/AgCl) EEG electrodes. The reference PiEEG cap uses 16 dry electrodes at international 10–20 positions, plus two ear-clip electrodes for reference and bias.",
    points: [
      {
        title: "Gel-free contact",
        text: "Allow the electrode to contact the scalp directly; part hair where needed.",
      },
      {
        title: "Mechanical fit",
        text: "Provide replaceable holders with gentle adjustable contact pressure. Measure the actual electrode before finalizing the CAD.",
      },
      {
        title: "Reference & bias",
        text: "Leave room for the two ear-clip leads.",
      },
    ],
    guide: "https://docs.pieeg.com/hardware/accessories/electrodes/",
    img: "/products/cap16-2.jpg",
    imgAlt: "16 dry Ag/AgCl comb electrodes from the PiEEG 16-channel cap kit",
  },
  {
    id: "snap-cables",
    label: "Hardware Reference · 02",
    title: "Snap-connector EEG cables",
    intro:
      "Design for detachable snap connections at the electrode end. The reference kit uses individual electrode cables with standard 2.54 mm connectors at the PiEEG board end.",
    points: [
      {
        title: "Snap access",
        text: "Leave clearance to attach and remove the snap without removing the headset.",
      },
      {
        title: "Cable routing",
        text: "Use integrated channels or clips to route leads toward the rear enclosure.",
      },
      {
        title: "Strain relief",
        text: "Keep cables secure and still to reduce movement-related noise; allow enough slack for fit adjustment.",
      },
    ],
    guide: KIT,
    img: "/products/cap8-dry-2.jpg",
    imgAlt: "Snap-connector EEG electrode cables from the PiEEG cap kit",
    alt: true,
  },
];

export function HardwareReferenceSections() {
  return (
    <>
      {HW_REFS.map((r) => (
        <section
          key={r.id}
          id={r.id}
          className={`py-14 border-b border-zinc-200 dark:border-zinc-800 ${
            r.alt
              ? "bg-linear-to-br from-slate-50 to-white dark:from-zinc-900/40 dark:to-zinc-950"
              : "bg-linear-to-br from-white to-cyan-50/60 dark:from-zinc-950 dark:to-cyan-950/15"
          }`}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid gap-8 md:grid-cols-[1.25fr_1fr] items-center">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                {r.label}
              </div>
              <h2 className="title-section mt-2 mb-3">{r.title}</h2>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {r.intro}
              </p>
              <div className="grid gap-2 my-5">
                {r.points.map((p) => (
                  <div
                    key={p.title}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/70 px-4 py-3 text-sm"
                  >
                    <strong className="block">{p.title}</strong>
                    <span className="text-zinc-600 dark:text-zinc-400">
                      {p.text}
                    </span>
                  </div>
                ))}
              </div>
              <div className="text-sm font-semibold">
                <a
                  href={r.guide}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  Hardware guide
                </a>
                <span className="mx-2 text-zinc-400">·</span>
                <a
                  href={KIT}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  Reference kit and product photos
                </a>
              </div>
            </div>
            <figure className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={r.img}
                alt={r.imgAlt}
                loading="lazy"
                className="w-full h-64 object-contain"
              />
              <figcaption className="mt-2 text-xs text-zinc-500">
                Reference kit photograph ·{" "}
                <a
                  href={KIT}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-700 underline"
                >
                  View original product gallery
                </a>
                . Confirm component dimensions and snap compatibility before
                printing.
              </figcaption>
            </figure>
          </div>
        </section>
      ))}
    </>
  );
}
