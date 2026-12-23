"use client";

import Link from "next/link";
import { useState } from "react";
import { docsSite } from "@/lib/shop/docs-site";
import { FLAGSHIPS } from "@/lib/shop/flagships";
import { getShopProduct, priceText } from "@/lib/shop/products";
import type { FlagshipSlug } from "@/lib/shop/routes";
import { SETS } from "@/lib/shop/sets";
import { AskTheTeam, DocumentList, Question, SECTION, Specs, TEXT_LINK as LINK } from "./details";
import { BTN, Cover, H2, Pic } from "./ui";

const SCHOLAR = "https://scholar.google.ca/scholar?hl=en&as_sdt=0%2C5&q=pieeg";

/** Everything under "What will you study?": the signal chain, papers, specs, documents and questions. */
export function FlagshipDetails({ slug, faq }: { slug: FlagshipSlug; faq: [string, string][] }) {
  const copy = FLAGSHIPS[slug];
  const name = getShopProduct(slug).name;
  return (
    <>
      <section aria-labelledby="chain-title" className={SECTION}>
        <h2 id="chain-title" className={`${H2} text-balance`}>
          <span className="md:hidden">See it live in your browser</span>
          <span className="hidden md:inline">From your body to your screen</span>
        </h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3 lg:mt-7 lg:gap-5">
          {copy.chain.map(({ image, title, text }, i) => (
            // A phone shows the last step only: the cap and the board are already above
            <div key={title} className={`${i < copy.chain.length - 1 ? "hidden md:block" : ""} min-w-0 overflow-hidden rounded-[14px] bg-shop-surface`}>
              <div className="relative flex h-[210px] items-center justify-center overflow-hidden lg:h-[280px]">
                {image.endsWith(".jpg") ? (
                  <Cover file={image} sizes="(min-width: 768px) 33vw, 100vw" position="0 0" />
                ) : (
                  <Pic file={image} sizes="330px" className="h-[180px] w-[76%] lg:h-[230px]" />
                )}
              </div>
              <div className="px-[22px] pt-[18px] pb-6">
                <strong className="hidden text-xl leading-[26px] font-semibold md:block">{title}</strong>
                <span className="text-shop-soft">{text}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="research" aria-labelledby="research-title" className={SECTION}>
        <h2 id="research-title" className={H2}>
          Published research
        </h2>
        <div className="mt-5 grid items-start gap-7 lg:mt-7 lg:grid-cols-[minmax(0,7fr)_minmax(320px,3fr)] lg:gap-16">
          <ul>
            {copy.papers.map((paper) => (
              <li key={paper.url} className="flex flex-wrap items-start gap-x-8 gap-y-1 border-t border-shop-line-strong py-5 lg:flex-nowrap">
                <div className="min-w-0 flex-1 basis-full lg:basis-0">
                  <span className="block text-sm leading-5 text-shop-soft">{paper.tag}</span>
                  <a href={paper.url} target="_blank" rel="noopener" className="block py-2.5 text-[19px] leading-[26px] font-semibold text-pretty underline underline-offset-2 lg:text-[21px] lg:leading-7">
                    {paper.title}
                    <span className="sr-only">, opens a new tab</span>
                  </a>
                  <span className="text-[15px] leading-[22px] text-shop-body">
                    {paper.authors}, {paper.where}. {paper.kind}.
                  </span>
                </div>
                <CopyCitation text={`${paper.authors}. ${paper.title}. ${paper.where}. ${paper.url}`} title={paper.title} />
              </li>
            ))}
          </ul>
          <div className="rounded-[14px] bg-shop-surface p-[22px] lg:p-7">
            <strong className="block text-5xl leading-[52px] font-semibold tracking-[-0.03em] lg:text-[60px] lg:leading-[62px]">11</strong>
            <span className="block text-[17px] leading-[25px]">academic papers cite PiEEG</span>
            <a href={SCHOLAR} target="_blank" rel="noopener" className={`${LINK} inline-flex min-h-11 items-center`}>
              See PiEEG on Google Scholar
            </a>
            <strong className="mt-4 block border-t border-shop-line pt-[18px] font-semibold">In use at 100+ universities and labs</strong>
            <p className="mt-1.5 text-shop-body">Including ETH Zürich, Imperial College London, the University of Tokyo and McGill.</p>
            <strong className="mt-4 block border-t border-shop-line pt-[18px] font-semibold">Try the data first</strong>
            <a href={copy.openData.url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center underline underline-offset-2">
              {copy.openData.title} ({copy.openData.where})
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="tools-title" className={SECTION}>
        <h2 id="tools-title" className={H2}>
          Works with the tools you know
        </h2>
        <ul className="mt-3.5 flex flex-wrap gap-x-6 text-[19px] leading-[30px] font-medium tracking-[-0.02em] text-shop-body lg:mt-5 lg:gap-x-11 lg:text-[32px] lg:leading-[48px]">
          {copy.tools.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      </section>

      <section id="details" className={`${SECTION} grid gap-10 lg:grid-cols-2 lg:gap-20`}>
        <div className="min-w-0">
          <h2 className={H2}>In the box</h2>
          <ul className="mt-4 text-[17px] leading-6">
            {copy.inTheBox.map((item, i) => (
              <li key={item} className="flex items-center gap-[18px] border-b border-shop-line py-3.5">
                {i === 0 && <Pic file={getShopProduct(slug).image} sizes="64px" className="h-14 w-16 shrink-0" />}
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-shop-soft">The Ready to Record Set adds the {SETS[slug].capShort}.</p>
        </div>
        <div className="min-w-0">
          <h2 className={H2}>The details</h2>
          <Specs rows={copy.specs} first={3} />
        </div>
      </section>

      <section id="docs" aria-labelledby="docs-title" className={SECTION}>
        <h2 id="docs-title" className={H2}>
          Technical documents
        </h2>
        <p className="mt-2.5 text-shop-soft">Free to download, no sign-up.</p>
        <DocumentList documents={copy.documents} />
        <div className="mt-[22px] flex flex-wrap items-center gap-x-7 gap-y-2">
          <a href={copy.documentsZip.url} download className={`${BTN.ink} min-h-[46px] px-6 text-base`}>
            {copy.documentsZip.label}
          </a>
          <Link href={copy.setupGuide} className={`${LINK} flex min-h-12 items-center`}>
            Step-by-step setup guide
          </Link>
          {copy.sourceCode && (
            <a href={copy.sourceCode} target="_blank" rel="noopener" className={`${LINK} flex min-h-12 items-center`}>
              Source code on GitHub
            </a>
          )}
          <a href={docsSite(slug)!} target="_blank" rel="noopener" className={`${LINK} flex min-h-12 items-center`}>
            Online documentation
          </a>
        </div>
      </section>

      <section aria-labelledby="which-title" className={SECTION}>
        <h2 id="which-title" className={H2}>
          Which one is for you?
        </h2>
        <div className="shop-row -mx-4 mt-5 scroll-px-4 gap-3 px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:mt-7">
          {[
            { slug: "ironbci-32", why: "For the most detail", what: "32 channels on a laptop" },
            { slug: "pieeg-16", why: "For building your own thing", what: "16 channels on a Raspberry Pi" },
            { slug: "octopus-16", why: "For moving around", what: "16 channels, wireless" },
          ]
            .sort((a, b) => Number(b.slug === slug) - Number(a.slug === slug))
            .map((card) => {
              const product = getShopProduct(card.slug);
              const here = card.slug === slug;
              const inside = (
                <>
                  <span className="flex h-[150px] items-center justify-center lg:h-[200px]">
                    <Pic file={product.image} sizes="280px" className="h-[130px] w-[72%] lg:h-[170px]" />
                  </span>
                  <span className="text-sm leading-5 text-shop-soft">{here ? "You are looking at this one" : card.why}</span>
                  <strong className="mt-0.5 mb-1 text-[22px] leading-7 font-semibold">{product.name}</strong>
                  <span>{card.what}</span>
                  <strong className="mt-3 text-lg font-semibold">{priceText(product)}
                    {product.sale === "elecrow" && ", on Elecrow"}</strong>
                </>
              );
              const shape = "flex w-[250px] shrink-0 snap-start flex-col rounded-[14px] bg-shop-surface px-6 pt-5 pb-6 md:w-auto md:min-w-0";
              return here ? (
                <div key={card.slug} className={shape}>
                  {inside}
                </div>
              ) : (
                <Link key={card.slug} href={`/store/${card.slug}`} className={shape}>
                  {inside}
                </Link>
              );
            })}
        </div>
      </section>

      <section aria-labelledby="faq-title" className={`${SECTION} pb-12 lg:pb-24`}>
        <h2 id="faq-title" className={H2}>
          Good to know
        </h2>
        <div className="mt-3">
          {faq.map(([question, answer], i) => (
            <Question key={question} question={question} open={i === faq.length - 1}>
              {answer}
            </Question>
          ))}
        </div>
        <AskTheTeam name={name} />
      </section>
    </>
  );
}

function CopyCitation({ text, title }: { text: string; title: string }) {
  const [state, setState] = useState<"" | "Copied" | "Not copied">("");
  return (
    <button
      type="button"
      aria-label={state ? undefined : `Copy citation: ${title}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("Copied");
        } catch {
          setState("Not copied");
        }
        setTimeout(() => setState(""), 2500);
      }}
      className="flex min-h-11 shrink-0 items-center text-[15px] font-semibold underline underline-offset-2"
    >
      <span role="status">{state}</span>
      {!state && "Copy citation"}
    </button>
  );
}
