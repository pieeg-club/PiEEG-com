"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState, type ComponentType } from "react";
import type { Photo } from "@/lib/shop/product-pages";
import type { ShopImage } from "@/lib/shop/products";
import { Dialog } from "./Dialog";
import { Cover, CubeIcon, Pic } from "./ui";

/** The cases are turned in a viewer of their own. The boards have a page for it. */
const CASE_VIEWERS: Record<string, ComponentType> = {
  "ironbci-32-enclosure": dynamic(() => import("@/components/ironbci32-enclosure-store/IronBCI32EnclosureMedia"), { ssr: false }),
  "pieeg-pi5-enclosure": dynamic(() => import("@/components/pieeg-pi5-enclosure-store/PiEEGPi5EnclosureMedia"), { ssr: false }),
  "octopus-16-enclosure": dynamic(() => import("@/components/octopus16-enclosure-store/Octopus16EnclosureMedia"), { ssr: false }),
};

const PILL = "absolute right-4 bottom-4 flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-[15px] font-semibold hover:bg-shop-surface";

export function ProductGallery({
  slug,
  name,
  image,
  shape,
  photos,
  view3d,
}: {
  slug: string;
  name: string;
  image: ShopImage;
  shape?: "ink" | "cover";
  photos: Photo[];
  view3d?: string;
}) {
  const [shown, setShown] = useState(0);
  const [turning, setTurning] = useState(false);
  const photo = photos[shown - 1];
  const CaseViewer = CASE_VIEWERS[slug];
  const ground = shape === "ink" ? "bg-shop-ink" : "bg-shop-signal";
  const turnLabel = (
    <>
      <CubeIcon />
      Turn it in 3D
    </>
  );

  return (
    <div className="min-w-0">
      <div className={`relative flex h-80 items-center justify-center overflow-hidden lg:h-[560px] lg:rounded-2xl ${photo ? "bg-white" : ground}`}>
        {photo ? (
          <Image src={photo.src} alt={photo.alt} fill unoptimized={photo.src.endsWith(".gif")} sizes="(min-width: 1024px) 700px, 100vw" className="object-contain" />
        ) : shape === "cover" ? (
          <Cover file={image} alt={name} sizes="(min-width: 1024px) 700px, 100vw" preload />
        ) : (
          <Pic file={image} alt={name} sizes="(min-width: 1024px) 540px, 76vw" eager className="h-auto max-h-[250px] min-h-36 w-auto max-w-[76%] lg:max-h-[490px] lg:min-h-[252px]" />
        )}
        {photo && (
          <a href={photo.src} target="_blank" rel="noopener" className={`${PILL} !right-auto left-4 border border-shop-line-strong`}>
            Full size
            <span className="sr-only">, opens a new tab</span>
          </a>
        )}
        {view3d && (
          <a href={view3d} target="_blank" rel="noopener" className={`${PILL} ${photo ? "border border-shop-line-strong" : ""}`}>
            {turnLabel}
            <span className="sr-only">, opens a new tab</span>
          </a>
        )}
        {CaseViewer && (
          <button type="button" onClick={() => setTurning(true)} className={`${PILL} ${photo ? "border border-shop-line-strong" : ""}`}>
            {turnLabel}
          </button>
        )}
      </div>

      {photos.length > 0 && (
        <div role="group" aria-label="Pictures" className="shop-row scroll-px-4 gap-2 px-4 pt-3 lg:scroll-px-0.5 lg:gap-2.5 lg:px-0.5 lg:pt-3.5">
          {[null, ...photos].map((item, i) => (
            <button
              key={item?.src ?? image}
              type="button"
              aria-pressed={i === shown}
              aria-label={item?.alt ?? name}
              onClick={() => setShown(i)}
              className={`relative flex h-[68px] w-[84px] shrink-0 snap-start items-center justify-center overflow-hidden rounded-[10px] border-2 -outline-offset-2 lg:h-[84px] lg:w-[104px] ${
                item ? "bg-white" : ground
              } ${i === shown ? "border-shop-ink" : "border-shop-line"}`}
            >
              {item ? (
                <Image src={item.src} alt="" fill unoptimized={item.src.endsWith(".gif")} sizes="104px" className="object-contain p-1" />
              ) : shape === "cover" ? (
                <Cover file={image} sizes="104px" />
              ) : (
                <Pic file={image} sizes="104px" className="h-[84%] w-[80%]" />
              )}
            </button>
          ))}
        </div>
      )}

      {turning && (
        <Dialog title={`${name} in 3D`} onClose={() => setTurning(false)} wide>
          <CaseViewer />
        </Dialog>
      )}
    </div>
  );
}
