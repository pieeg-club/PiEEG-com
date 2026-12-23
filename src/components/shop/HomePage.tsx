"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { addToCart, useCart } from "@/lib/shop/cart";
import { CATEGORIES } from "@/lib/shop/categories";
import { money } from "@/lib/shop/pricing";
import { getShopProduct, type ShopImage } from "@/lib/shop/products";
import { FLAGSHIP_SLUGS } from "@/lib/shop/routes";
import { cents, setItems, SETS, setTotal, type SetChoice } from "@/lib/shop/sets";
import { CartBar, StickyBar } from "./BottomBar";
import { EmailField } from "./EmailField";
import { HomeHero } from "./HomeHero";
import { ProductCard } from "./ProductCard";
import { HowMany } from "./SetPicker";
import { ShopShell, useShop } from "./ShopShell";
import { BTN, Cover, H2, Pic, Tick, WRAP } from "./ui";
import { University } from "./University";

export function HomePage({ outOfStock }: { outOfStock: string[] }) {
  return (
    <ShopShell outOfStock={outOfStock}>
      <Home />
    </ShopShell>
  );
}

function Home() {
  const router = useRouter();
  const { isOut } = useShop();
  const [choice, setChoice] = useState<SetChoice>({ board: "ironbci-32", withCap: !isOut("32ch-wet-cap"), withCase: false, qty: 1 });

  // The quote builder used to live on this page. Links to it are still around.
  useEffect(() => {
    if (/^#bulk/.test(window.location.hash)) router.replace("/store/quote");
  }, [router]);

  return (
    <>
      <main className="shop flex-1 bg-white text-base leading-6 text-shop-ink">
        <HomeHero />
        <WaysToStart />
        <RecordSection choice={choice} onChange={setChoice} />

        <section id="lab" aria-labelledby="lab-title" className={`${WRAP} scroll-mt-4 pt-12 md:pt-[72px]`}>
          <WideBanner id="lab" photo="scene-lab.jpg" position="50% 27%" text="Brain, muscles, heart and eyes, on every bench." height="md:h-[360px]" />
          <CardRow>
            <ProductCard slug="ironbci-32" />
            <ProductCard slug="32ch-wet-cap" />
            <ProductCard slug="emg-kit" />
            <ProductCard slug="ironbci-32-enclosure" />
          </CardRow>
        </section>

        <section id="pi" aria-labelledby="pi-title" className={`${WRAP} scroll-mt-4 pt-12 md:pt-14`}>
          <div className="gap-5 lg:grid lg:grid-cols-2">
            <TallBanner id="pi" photo="scene-desk.jpg" position="35% 50%" text="Snap it on. Start recording." />
            <CardRow half>
              <ProductCard slug="pieeg-16" />
              <ProductCard slug="pieeg" />
              <ProductCard slug="pieeg-24" />
              <ProductCard slug="pieeg-pi5-enclosure" />
            </CardRow>
          </div>
        </section>

        <section id="wireless" aria-labelledby="wireless-title" className={`${WRAP} scroll-mt-4 pt-12 md:pt-14`}>
          <div className="gap-5 lg:grid lg:grid-cols-2">
            <div className="lg:order-2">
              <TallBanner id="wireless" photo="scene-coin.jpg" position="32% 50%" text="Nothing between you and your computer." />
            </div>
            <CardRow half>
              <ProductCard slug="octopus-16" />
              <ProductCard slug="ironbci" />
              <ProductCard slug="16ch-cap" />
              <ProductCard slug="octopus-16-enclosure" />
            </CardRow>
          </div>
        </section>

        <section id="learn" aria-labelledby="learn-title" className={`${WRAP} scroll-mt-4 pt-12 md:pt-14`}>
          <WideBanner id="learn" photo="scene-class.jpg" text="A whole class on real signals, one kit per desk." height="md:h-[350px]" />
          <CardRow>
            <ProductCard slug="octobio-kit" />
            <ProductCard slug="microbci" />
            <ProductCard slug="jneeg" />
            <ProductCard slug="ardeeg" />
          </CardRow>
        </section>

        <University />
        <Demo />
      </main>

      <CartBar
        empty={
          isOut(choice.board) ? null : (
            <StickyBar className="md:hidden">
              <div className="flex items-center justify-between gap-3.5 px-4 pt-3 pb-[max(18px,env(safe-area-inset-bottom))]">
                <div className="min-w-0">
                  <strong aria-live="polite" className="block text-[22px] leading-[27px] font-semibold">
                    {money(setTotal(choice))}
                  </strong>
                  <span className="block text-[13px] leading-[18px] text-shop-soft">{describe(choice)}</span>
                </div>
                <SetButtons choice={choice} compact />
              </div>
            </StickyBar>
          )
        }
      />
    </>
  );
}

const describe = ({ board, withCap, withCase }: SetChoice) =>
  getShopProduct(board).name + (withCap ? (withCase ? ", cap and case" : " and cap") : withCase ? " and case" : "");

function SetButtons({ choice, compact }: { choice: SetChoice; compact?: boolean }) {
  const { pay } = useShop();
  const items = setItems(choice);
  const size = compact ? "min-h-[50px] text-base" : "min-h-[52px] text-base md:text-[17px]";
  return (
    <div className="flex shrink-0 gap-2 md:gap-3">
      <button type="button" onClick={() => pay(items)} className={`${BTN.white} ${size} ${compact ? "px-3.5" : "px-4 md:px-[26px]"}`}>
        Buy now
      </button>
      <button type="button" onClick={() => addToCart(items)} className={`${BTN.buy} ${size} ${compact ? "px-4" : "px-4 md:px-8"}`}>
        {choice.qty > 1 ? `Add ${choice.qty} to cart` : "Add to cart"}
      </button>
    </div>
  );
}

/* ── Four ways to start ── */
const WAYS: { slug: string; photo: ShopImage; text: string; board?: ShopImage; boardClass?: string }[] = [
  { slug: "ironbci-32", photo: "scene-cap.jpg", text: "32 channels for research", board: "board-ironbci-32.png", boardClass: "-top-[26px] right-1.5 w-[158px] md:-top-[34px] md:right-2 md:w-[178px]" },
  { slug: "pieeg-16", photo: "scene-desk-blur.jpg", text: "16 channels on your Raspberry Pi", board: "board-pieeg-16.png", boardClass: "top-[34px] left-[6%] w-[88%]" },
  { slug: "octopus-16", photo: "scene-coin-portrait.jpg", text: "Wireless, and barely bigger than a coin" },
  { slug: "octobio-kit", photo: "scene-class-blur.jpg", text: "First signals, in class", board: "kit-octobio.png", boardClass: "top-[60px] left-[2%] w-[96%]" },
];

function WaysToStart() {
  return (
    <section aria-labelledby="ways-title" className="mx-auto max-w-[1376px] pt-11 md:px-8 md:pt-[72px]">
      <h2 id="ways-title" className={`${H2} px-4 md:px-0`}>
        Four ways to start
      </h2>
      <div className="shop-row scroll-px-4 gap-3.5 px-4 pt-[46px] md:grid md:grid-cols-2 md:gap-x-5 md:gap-y-14 md:overflow-visible md:px-0 md:pt-16 lg:grid-cols-4">
        {WAYS.map(({ slug, photo, text, board, boardClass }) => {
          const product = getShopProduct(slug);
          const here = product.sale === "stripe";
          const inside = (
            <>
              <span className="absolute inset-0 overflow-hidden rounded-[14px]">
                <Cover file={photo} sizes="(min-width: 1024px) 320px, (min-width: 768px) 50vw, 290px" />
              </span>
              <span className="absolute inset-0 rounded-[14px] bg-[linear-gradient(rgba(23,18,15,0)_40%,rgba(23,18,15,0.88)_82%)]" />
              {board && <Pic file={board} sizes="320px" className={`absolute h-auto drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)] ${boardClass}`} />}
              <span className="absolute inset-x-[22px] bottom-[22px] block">
                <strong className="block text-2xl leading-[30px] font-semibold">{product.name}</strong>
                <span className="mt-0.5 mb-3.5 block min-h-11 text-base leading-[22px]">{text}</span>
                <span className="flex items-center justify-between">
                  <span className="text-lg font-semibold">{money(cents(slug))}</span>
                  <span className={`rounded-lg px-5 py-2.5 text-[15px] leading-6 font-semibold ${here ? "bg-shop-buy-dark text-white" : "bg-white text-shop-ink"}`}>
                    {here ? "Buy" : "Buy on Elecrow"}
                  </span>
                </span>
              </span>
            </>
          );
          const card = "relative block h-[420px] w-[290px] shrink-0 snap-center rounded-[14px] text-white md:h-[480px] md:w-auto";
          return here ? (
            <Link key={slug} href={`/store/${slug}`} className={card}>
              {inside}
            </Link>
          ) : (
            <a key={slug} href={product.elecrow!} target="_blank" rel="noopener" className={card}>
              {inside}
              <span className="sr-only">Opens a new tab</span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

/* ── Get set to record ── */
function RecordSection({ choice, onChange }: { choice: SetChoice; onChange: (choice: SetChoice) => void }) {
  const { isOut } = useShop();
  const cartHasItems = Object.keys(useCart()).length > 0;
  const { board, withCap, withCase } = choice;
  const set = SETS[board];
  const boardProduct = getShopProduct(board);
  const capProduct = getShopProduct(set.cap);
  const is32 = board === "ironbci-32";
  const out = isOut(board);

  return (
    <section id="record" aria-labelledby="record-title" className="mt-14 scroll-mt-4 bg-shop-signal py-11 md:mt-16 md:py-[60px]">
      <div className={WRAP}>
        <div className="mb-3.5 md:mb-7 md:flex md:flex-wrap md:items-end md:justify-between md:gap-5">
          <div>
            <h2 id="record-title" className={H2}>
              Get set to record
            </h2>
            <p className="mt-2 mb-[18px] text-base leading-6 text-shop-body md:mb-0 md:text-lg md:leading-[26px]">
              The board reads your signals. The cap picks up the brain. They ship together.
            </p>
          </div>
          <div role="group" aria-label="Board" className="flex gap-2">
            {FLAGSHIP_SLUGS.map((slug) => (
              <button
                key={slug}
                type="button"
                aria-pressed={slug === board}
                onClick={() => onChange({ ...choice, board: slug, withCap: withCap && !isOut(SETS[slug].cap), withCase: withCase && !isOut(SETS[slug].case) })}
                className={`h-[46px] rounded-lg border border-shop-ink px-[22px] text-base font-semibold ${
                  slug === board ? "bg-shop-ink text-white" : "bg-white text-shop-ink"
                }`}
              >
                {getShopProduct(slug).name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 md:gap-5">
          <SetOption
            on={!withCap}
            onPick={() => onChange({ ...choice, withCap: false })}
            title="Board only"
            text="Use your own cap or electrodes."
            price={money(cents(board))}
            className="order-2 md:order-1"
          >
            <Pic file={boardProduct.image} sizes="354px" className={`w-auto ${is32 ? "h-40 md:h-[220px]" : "h-[120px] md:h-[180px]"}`} />
          </SetOption>
          <SetOption
            on={withCap}
            onPick={() => onChange({ ...choice, withCap: true })}
            disabled={isOut(set.cap)}
            title="Ready to Record Set"
            text={isOut(set.cap) ? "The cap is out of stock for now." : `The board and the ${set.capShort} that fits it.`}
            price={money(cents(board) + cents(set.cap))}
            className="order-1 md:order-2"
          >
            <Pic file={boardProduct.image} sizes="290px" className={`w-auto ${is32 ? "h-[120px] md:h-[180px]" : "h-[100px] md:h-40"}`} />
            <Pic file={capProduct.image} sizes="180px" className={`w-auto ${is32 ? "-ml-2 h-[180px] md:h-60" : "ml-1.5 h-[150px] md:h-[210px]"}`} />
          </SetOption>
        </div>

        <button
          type="button"
          aria-pressed={withCase}
          disabled={isOut(set.case)}
          onClick={() => onChange({ ...choice, withCase: !withCase })}
          className={`mt-3 flex min-h-14 w-full items-center gap-3.5 rounded-xl border bg-white px-[18px] py-2 text-left text-base leading-[22px] disabled:opacity-60 md:mt-4 ${
            withCase ? "border-shop-ink shadow-[inset_0_0_0_1px_var(--color-shop-ink)]" : "border-shop-line-strong"
          }`}
        >
          <Tick on={withCase} square />
          <strong className="flex-1 font-semibold">Add the case for {is32 ? "IronBCI-32" : "Raspberry Pi 5"}</strong>
          <strong className="font-semibold">{money(cents(set.case))}</strong>
        </button>

        <div className="mt-4 md:mt-7">
          <HowMany choice={choice} onChange={(qty) => onChange({ ...choice, qty })} name={boardProduct.name} />
        </div>

        <div className="mt-[18px] flex flex-wrap items-center justify-between gap-x-10 gap-y-5 md:mt-6 md:border-t md:border-shop-ink/25 md:pt-6">
          <p className="max-w-[640px] text-[15px] leading-[22px] text-shop-body md:text-base md:leading-6">
            <strong>You will also need:</strong> {!withCap && "A cap or electrodes with 2.54 mm connectors. "}
            {set.need}
          </p>
          {out ? (
            <div className="w-full max-w-[420px]">
              <p className="mb-2 font-semibold">{boardProduct.name} is out of stock for now.</p>
              <EmailField product={boardProduct.name} label="Email me when it is back" soft />
            </div>
          ) : (
            // On a phone the bottom bar has these buttons, until it shows the cart
            <div className={`w-full items-center justify-between gap-3 md:flex md:w-auto ${cartHasItems ? "flex" : "hidden"}`}>
              <strong aria-live="polite" className="text-[22px] leading-[34px] font-semibold md:mr-3 md:text-[28px]">
                {money(setTotal(choice))}
              </strong>
              <SetButtons choice={choice} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function SetOption({
  on,
  onPick,
  title,
  text,
  price,
  className,
  disabled,
  children,
}: {
  on: boolean;
  onPick: () => void;
  title: string;
  text: string;
  price: string;
  className: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onPick}
      className={`block w-full min-w-0 overflow-hidden rounded-[14px] border bg-white text-left disabled:opacity-60 ${
        on ? "border-shop-ink shadow-[0_0_0_1px_var(--color-shop-ink)]" : "border-shop-line-strong"
      } ${className}`}
    >
      <span className="relative flex h-[190px] items-center justify-center pt-4 md:h-[250px]">
        {children}
        <span className="absolute top-4 right-4">
          <Tick on={on} />
        </span>
      </span>
      <span className="flex items-end justify-between gap-4 px-[18px] pt-3.5 pb-[18px] md:px-[26px] md:pt-[18px] md:pb-6">
        <span>
          <strong className="block text-[19px] leading-7 font-semibold md:text-[22px]">{title}</strong>
          <span className="block text-[15px] leading-[22px] text-shop-soft md:text-base">{text}</span>
        </span>
        <strong className="text-xl leading-7 font-semibold md:text-2xl">{price}</strong>
      </span>
    </button>
  );
}

/* ── Sections. Their ids are linked from elsewhere on the site. ── */
const SECTION_PAGES: Record<string, string> = { lab: "lab", pi: "raspberry-pi", wireless: "wireless", learn: "learning" };

function BannerText({ id, text, big }: { id: string; text: string; big: boolean }) {
  const { slug, title } = CATEGORIES.find((c) => c.slug === SECTION_PAGES[id])!;
  return (
    <div className={`absolute inset-x-5 bottom-5 ${big ? "md:right-auto md:bottom-11 md:left-12 md:max-w-[440px]" : ""}`}>
      <h2 id={`${id}-title`} className={`mb-1.5 text-[28px] leading-[33px] font-semibold tracking-[-0.02em] ${big ? "md:text-[40px] md:leading-[46px]" : ""}`}>
        {title}
      </h2>
      <p className={`mb-4 text-base leading-[23px] ${big ? "md:mb-5 md:text-lg md:leading-[26px]" : ""}`}>{text}</p>
      <Link href={`/store/${slug}`} aria-label={`See all: ${title}`} className={`${BTN.plainWhite} min-h-[46px] px-6 text-base`}>
        See all
      </Link>
    </div>
  );
}

const FADE_UP = "absolute inset-0 bg-[linear-gradient(rgba(23,18,15,0)_12%,rgba(23,18,15,0.84)_52%)]";

function WideBanner({ id, photo, position, text, height }: { id: string; photo: ShopImage; position?: string; text: string; height: string }) {
  return (
    <div className={`on-dark relative h-[340px] overflow-hidden rounded-[14px] text-white ${height}`}>
      <Cover file={photo} sizes="(min-width: 1376px) 1312px, 100vw" position={position} />
      <div className={`${FADE_UP} md:bg-[linear-gradient(90deg,rgba(23,18,15,0.94)_12%,rgba(23,18,15,0.76)_40%,rgba(23,18,15,0)_72%)]`} />
      <BannerText id={id} text={text} big />
    </div>
  );
}

function TallBanner({ id, photo, position, text }: { id: string; photo: ShopImage; position?: string; text: string }) {
  return (
    <div className="on-dark relative h-[340px] overflow-hidden rounded-[14px] text-white lg:h-full lg:min-h-[750px]">
      <Cover file={photo} sizes="(min-width: 1024px) 50vw, 100vw" position={position} />
      <div className={`${FADE_UP} lg:bg-[linear-gradient(rgba(23,18,15,0)_40%,rgba(23,18,15,0.9)_82%)]`} />
      <BannerText id={id} text={text} big={false} />
    </div>
  );
}

function CardRow({ children, half }: { children: React.ReactNode; half?: boolean }) {
  return (
    <div
      className={`shop-row -mx-4 scroll-px-4 gap-3 px-4 pt-3 md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pt-5 ${
        half ? "lg:pt-0" : "lg:grid-cols-4"
      }`}
    >
      {children}
    </div>
  );
}

/* ── Demo ── */
function Demo() {
  return (
    <section aria-labelledby="demo-title" className="mt-14 overflow-hidden bg-shop-ink pt-[52px] text-center text-white md:mt-24 md:pt-20">
      <div className={WRAP}>
        <h2 id="demo-title" className="mx-auto mb-2.5 max-w-[760px] text-[32px] leading-9 font-semibold tracking-[-0.03em] text-balance md:text-5xl md:leading-[52px]">
          Watch your signals live, in your browser.
        </h2>
        <p className="mb-5 text-base leading-6 text-shop-ondark md:mb-[26px] md:text-lg md:leading-[26px]">Free app. Try it now, no hardware needed.</p>
        <div className="on-dark">
          <a href="https://cloud.pieeg.com/" target="_blank" rel="noopener" className={`${BTN.plainWhite} min-h-[46px] px-6 text-base`}>
            Open the demo
            <span className="sr-only">, opens a new tab</span>
          </a>
        </div>
        <Pic
          file="screen-pieeg-server.jpg"
          alt="The PiEEG dashboard with live channels and a spectrogram"
          sizes="(min-width: 1080px) 1080px, 560px"
          className="mt-8 h-auto w-[560px] max-w-none rounded-tl-[10px] !object-cover object-top md:mx-auto md:mt-12 md:h-[370px] md:w-full md:max-w-[1080px] md:rounded-t-xl"
        />
      </div>
    </section>
  );
}
