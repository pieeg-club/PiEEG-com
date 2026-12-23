import Link from "next/link";
import { pieegXrKickstarterUrl } from "@/lib/kickstarter";
import { docsSite } from "@/lib/shop/docs-site";
import { money } from "@/lib/shop/pricing";
import { CASE_PHOTOS, HERO_PICTURES, PRODUCT_PAGES } from "@/lib/shop/product-pages";
import { getShopProduct, priceText, type ShopProduct } from "@/lib/shop/products";
import { quoteHref } from "@/lib/shop/routes";
import type { StoreProduct } from "@/lib/store-catalog";
import { BuyBar, BuyBox } from "./BuyBox";
import { AskTheTeam, DocumentList, Question, Specs, TEXT_LINK } from "./details";
import { GuideMoved } from "./GuideMoved";
import { ProductGallery } from "./ProductGallery";
import { ShopShell } from "./ShopShell";
import { BTN, ExternalIcon, H2, Pic } from "./ui";

const SECTION = "mx-auto w-full max-w-[1376px] scroll-mt-4 px-4 pt-12 lg:px-8 lg:pt-[88px]";
const ROW_LINK = "flex min-h-11 items-center font-semibold underline underline-offset-2";

/** Every product page except IronBCI-32 and PiEEG-16. `live` is the product as the rest of the site knows it. */
export function ProductPage({ live, outOfStock }: { live: StoreProduct; outOfStock: string[] }) {
  const { slug } = live;
  const product = getShopProduct(slug);
  const page = PRODUCT_PAGES[slug];
  const { name } = product;
  const { documents, guide } = page;
  const online = docsSite(slug);
  const view3d = live.gallery.find((g) => g.model3d)?.model3d;
  const photos = CASE_PHOTOS[slug] ?? live.gallery.filter((g) => !g.model3d).map(({ src, alt }) => ({ src, alt }));

  return (
    <ShopShell outOfStock={outOfStock}>
      <main className="shop flex-1 bg-white pb-12 text-base leading-6 text-shop-ink lg:pb-24">
        <div className="mx-auto grid max-w-[1376px] items-start gap-x-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:px-8 lg:pt-7">
          <ProductGallery slug={slug} name={name} image={product.image} shape={HERO_PICTURES[product.image]} photos={photos} view3d={view3d} />
          <div className="min-w-0 px-4 pt-6 lg:p-0">
            <h1 className="mb-2 text-4xl leading-10 font-semibold tracking-[-0.03em] text-balance lg:text-5xl lg:leading-[52px]">{name}</h1>
            <p className="mb-3.5 text-lg leading-[26px] text-pretty text-shop-body lg:text-xl lg:leading-7">{page.headline}</p>
            <ul className="mb-[18px] list-disc pl-5">
              {page.bullets.map((text) => (
                <li key={text} className="py-[3px]">
                  {text}
                </li>
              ))}
            </ul>
            <BuyBox slug={slug} />
            {page.need.length > 0 && (
              <div className="mt-5 rounded-[10px] bg-shop-soon px-4 py-3.5 text-[15px] leading-[22px]">
                <strong>You will also need</strong>
                <ul className="mt-1.5 list-disc pl-[18px]">
                  {page.need.map((text) => (
                    <li key={text} className="py-px">
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-x-6 text-[15px]">
              {documents.length > 0 && (
                <>
                  <a href={documents[0].url} target="_blank" rel="noopener" className={ROW_LINK}>
                    Datasheet (PDF)
                  </a>
                  <a href="#docs" className={ROW_LINK}>
                    {documents.length > 2 ? <><span className="max-lg:hidden">All&nbsp;</span>{documents.length} documents</> : "Both documents"}
                  </a>
                </>
              )}
              {guide && (
                <Link href={guide} className={ROW_LINK}>
                  Setup guide
                </Link>
              )}
              {live.videoId && (
                <a href={`https://www.youtube.com/watch?v=${live.videoId}`} target="_blank" rel="noopener" className={ROW_LINK}>
                  Watch the video
                </a>
              )}
              <Link href={quoteHref([{ slug, qty: 1 }])} className={ROW_LINK}>
                Get a quote
              </Link>
            </div>
          </div>
        </div>

        <section id="setup" aria-labelledby="setup-title" className={SECTION}>
          <h2 id="setup-title" className={H2}>
            {page.setupTitle}
          </h2>
          <div className="shop-row -mx-4 mt-5 scroll-px-4 gap-3 px-4 md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 lg:mt-7 lg:grid-cols-4">
            {page.setup.map((other) => (
              <SetupCard key={other} product={getShopProduct(other)} isOut={outOfStock.includes(other)} />
            ))}
          </div>
        </section>

        <section aria-labelledby="why-title" className="mt-12 bg-shop-ink py-12 text-white lg:mt-[88px] lg:py-20">
          <div className="mx-auto max-w-[1376px] px-4 lg:px-8">
            <h2 id="why-title" className="text-[32px] leading-[37px] font-semibold tracking-[-0.03em] lg:text-[52px] lg:leading-[56px]">
              {page.whyTitle}
            </h2>
            <div className="mt-[26px] grid gap-7 md:auto-cols-fr md:grid-flow-col lg:mt-10 lg:gap-10">
              {page.why.map(({ title, text }) => (
                <div key={title} className="border-t-2 border-shop-signal pt-[18px]">
                  <h3 className="mb-2 text-[22px] leading-7 font-semibold tracking-[-0.02em] lg:text-[26px] lg:leading-8">{title}</h3>
                  <p className="text-[17px] leading-[25px] text-shop-ondark lg:text-lg lg:leading-[27px]">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {page.steps.length > 0 && guide && (
          <section aria-labelledby="steps-title" className={SECTION}>
            <h2 id="steps-title" className={H2}>
              Set up in {page.steps.length} steps
            </h2>
            <ol className="mt-4 grid gap-x-16 md:grid-cols-2">
              {page.steps.map((step, i) => (
                <li key={step} className="flex gap-3.5 border-b border-shop-line py-3.5 text-[17px] leading-[26px]">
                  <span aria-hidden="true" className="w-7 shrink-0 text-lg font-semibold">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <Link href={guide} className={`${TEXT_LINK} mt-2.5 inline-flex min-h-12 items-center`}>
              Open the full guide
            </Link>
          </section>
        )}

        <section id="details" className={`${SECTION} grid gap-x-20 gap-y-12 lg:grid-cols-2`}>
          <div className="min-w-0">
            <h2 className={H2}>In the box</h2>
            <ul className="mt-4">
              {page.box.map(([qty, item, detail]) => (
                <li key={item} className="border-b border-shop-line py-3.5">
                  <strong className="block text-[17px] leading-6 font-semibold">
                    {qty > 1 && `${qty} × `}
                    {item}
                  </strong>
                  {detail && <span className="text-[15px] leading-[22px] text-shop-soft">{detail}</span>}
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0">
            <h2 className={H2}>The details</h2>
            <Specs rows={page.specs} first={4} />
          </div>
        </section>

        {documents.length > 0 && (
          <section id="docs" aria-labelledby="docs-title" className={SECTION}>
            <h2 id="docs-title" className={H2}>
              Technical documents
            </h2>
            <p className="mt-2.5 text-shop-soft">Free to download, no sign-up.</p>
            <DocumentList documents={documents} />
            <div className="mt-[22px] flex flex-wrap items-center gap-x-7 gap-y-2">
              {page.zip && (
                <a href={page.zip.url} download className={`${BTN.ink} min-h-[46px] px-6 text-base`}>
                  {page.zip.label}
                </a>
              )}
              {page.code && (
                <a href={page.code} target="_blank" rel="noopener" className={`${TEXT_LINK} flex min-h-12 items-center`}>
                  Code on GitHub
                </a>
              )}
              {page.prints && (
                <a href={page.prints} target="_blank" rel="noopener" className={`${TEXT_LINK} flex min-h-12 items-center`}>
                  3D files to print
                </a>
              )}
              {online && (
                <a href={online} target="_blank" rel="noopener" className={`${TEXT_LINK} flex min-h-12 items-center`}>
                  Online documentation
                </a>
              )}
            </div>
          </section>
        )}

        <section aria-labelledby="faq-title" className={SECTION}>
          <h2 id="faq-title" className={H2}>
            Good to know
          </h2>
          <div className="mt-3">
            {page.faq.map(([question, answer]) => (
              <Question key={question} question={question}>
                {answer}
              </Question>
            ))}
            <Question question={page.safety.q} open>
              <ul className="list-disc pl-5">
                {page.safety.points.map((text) => (
                  <li key={text} className="py-1">
                    {text}
                  </li>
                ))}
              </ul>
            </Question>
          </div>
          <AskTheTeam name={name} />
        </section>
      </main>
      <BuyBar slug={slug} />
      {guide && <GuideMoved guide={guide} />}
    </ShopShell>
  );
}

/** What the two boards sold here say on the cards of other products. */
const BOARD_LINES: Record<string, string> = {
  "ironbci-32": "32 channels on a laptop",
  "pieeg-16": "16 channels on a Raspberry Pi",
};

function SetupCard({ product, isOut }: { product: ShopProduct; isOut: boolean }) {
  const { slug, name, sale } = product;
  const price = product.priceUsd !== null ? money(product.priceUsd * 100) : priceText(product);
  const href = `/store/${slug}`;
  const button = "min-h-12 w-full px-3 text-[15px]";
  const [label, style] = isOut
    ? ["Out of stock", BTN.soon]
    : sale === "stripe"
      ? ["Buy", BTN.buy]
      : sale === "very-soon"
        ? ["Very soon", BTN.soon]
        : ["See it", BTN.white];
  const outside = sale === "elecrow" ? { url: product.elecrow!, label: "Buy on Elecrow" } : { url: pieegXrKickstarterUrl("store_setup"), label: "Back on Kickstarter" };
  return (
    <article className="flex w-[232px] shrink-0 snap-start flex-col rounded-[14px] bg-shop-surface px-4 pt-3.5 pb-4 md:w-auto md:min-w-0 lg:px-[22px] lg:pt-[18px] lg:pb-[22px]">
      <Link href={href} className="flex flex-col">
        <span className="flex h-[150px] items-center justify-center lg:h-[190px]">
          <Pic file={product.image} sizes="240px" className="h-auto max-h-[126px] w-auto max-w-[78%] lg:max-h-[166px]" />
        </span>
        <span className="flex justify-between gap-2.5 text-[17px] leading-6 font-semibold lg:text-lg">
          <strong className="font-semibold">{name}</strong>
          {price && <span className="font-normal whitespace-nowrap">{price}</span>}
        </span>
        <span className="mt-1 mb-4 text-[15px] leading-[21px] text-shop-soft">{BOARD_LINES[slug] ?? PRODUCT_PAGES[slug].headline}</span>
      </Link>
      <div className="mt-auto">
        {!isOut && (sale === "elecrow" || sale === "kickstarter") ? (
          <a href={outside.url} target="_blank" rel="noopener" className={`${BTN.white} ${button}`}>
            {outside.label}
            <ExternalIcon />
            <span className="sr-only">
              {name}, opens a new tab
            </span>
          </a>
        ) : (
          <Link href={href} aria-label={`${label}: ${name}`} className={`${style} ${button}`}>
            {label}
          </Link>
        )}
      </div>
    </article>
  );
}
