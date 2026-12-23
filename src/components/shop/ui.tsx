import Image from "next/image";
import type { CSSProperties } from "react";
import { IMAGE_SIZES, type ShopImage } from "@/lib/shop/products";

/* ── Buttons. Violet orders, white with an ink border is the other way to order, ink asks for a quote. ── */
const BASE =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold text-center transition-[background-color,opacity] disabled:opacity-60";
export const BTN = {
  buy: `${BASE} bg-shop-buy text-white hover:bg-[#5a1fe6]`,
  buyOnDark: `${BASE} bg-shop-buy-dark text-white hover:bg-shop-buy`,
  white: `${BASE} border-[1.5px] border-shop-ink bg-white text-shop-ink hover:bg-shop-surface`,
  plainWhite: `${BASE} bg-white text-shop-ink hover:bg-shop-surface`,
  ink: `${BASE} bg-shop-ink text-white hover:bg-[#3a332e]`,
  added: `${BASE} border-[1.5px] border-shop-ink bg-shop-signal text-shop-ink`,
  soon: `${BASE} bg-shop-soon text-shop-ink hover:bg-shop-line`,
};

export const WRAP = "mx-auto w-full max-w-[1376px] px-4 md:px-8";
export const H2 = "text-[28px] leading-[33px] font-semibold tracking-[-0.025em] md:text-[40px] md:leading-[46px]";

/** A picture from public/shop with its real proportions. Size it with max-w / max-h or h / w classes. */
export function Pic({
  file,
  alt = "",
  sizes,
  className = "",
  style,
  eager,
}: {
  file: ShopImage;
  alt?: string;
  sizes: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
}) {
  const [width, height] = IMAGE_SIZES[file];
  return (
    <Image
      src={`/shop/${file}`}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      className={`object-contain ${className}`}
      style={style}
    />
  );
}

/** A photo that fills its (positioned) parent. */
export function Cover({
  file,
  alt = "",
  sizes,
  position,
  preload,
  className = "",
}: {
  file: ShopImage;
  alt?: string;
  sizes: string;
  position?: string;
  preload?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={`/shop/${file}`}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      className={`object-cover ${className}`}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}

/* ── Icons ── */
type IconProps = { className?: string };
export const SearchIcon = ({ className }: IconProps) => (
  <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className={className}>
    <circle cx="9" cy="9" r="6" />
    <path d="M13.5 13.5L18 18" />
  </svg>
);
export const CartIcon = () => (
  <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <path d="M2 3h3l2 10h9l2-7H6" />
    <circle cx="8" cy="17" r="1" />
    <circle cx="15" cy="17" r="1" />
  </svg>
);
export const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <path d="M2 5h16M2 10h16M2 15h16" />
  </svg>
);
export const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M2 2l10 10M12 2L2 12" />
  </svg>
);
export const CheckIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="M2.5 7.5l3 3 6-7" />
  </svg>
);
export const ExternalIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="shrink-0">
    <path d="M3 10L10 3M4.5 3H10v5.5" />
  </svg>
);
export const DownloadIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
    <path d="M11 3v11M6.5 10l4.5 4.5L15.5 10M4 18.5h14" />
  </svg>
);
export const CubeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 2l7 4v8l-7 4-7-4V6zM3 6l7 4 7-4M10 10v8" />
  </svg>
);
export const ChevronIcon = ({ left }: { left?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d={left ? "M11 3L5 9l6 6" : "M7 3l6 6-6 6"} />
  </svg>
);

/** Round (one of several) or square (on or off) tick. Decoration only: the button around it carries the state. */
export function Tick({ on, square }: { on: boolean; square?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center border-[1.5px] text-white ${
        square ? "size-6 rounded-md" : "size-[26px] rounded-full"
      } ${on ? "border-shop-ink bg-shop-ink" : "border-shop-field bg-white"}`}
    >
      {on && <CheckIcon />}
    </span>
  );
}

export function Stepper({
  value,
  onChange,
  name,
  min = 0,
  max = 500,
  className = "",
}: {
  value: number;
  onChange: (value: number) => void;
  /** What is counted, for screen readers. */
  name: string;
  min?: number;
  max?: number;
  className?: string;
}) {
  const button = "h-full w-12 shrink-0 text-[22px] leading-none disabled:opacity-35";
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className={`flex h-[46px] items-center justify-between rounded-lg border border-shop-ink bg-white ${className}`}>
      <button type="button" className={button} aria-label={`One less ${name}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        &minus;
      </button>
      <strong aria-live="polite" className="min-w-7 text-center text-[17px] font-semibold tabular-nums">
        {value}
      </strong>
      <button type="button" className={button} aria-label={`One more ${name}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}

export function ProgressBar({ percent, className = "h-1.5" }: { percent: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`block overflow-hidden rounded bg-shop-line ${className}`}>
      <span className="block h-full bg-shop-ink transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${Math.min(100, percent)}%` }} />
    </span>
  );
}
