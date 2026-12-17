"use client";

/**
 * Extra blocks for individual store pages (/store/[slug]):
 *   Docs  – technical documentation panel, shown as a third column in the hero
 *   Guide – interactive guide, shown after Technical Specifications
 *   Media – replaces the photo gallery at the top left of the hero (e.g. an interactive 3D model)
 *   Buy   – replaces the purchase box (e.g. a subscribe form for an upcoming product)
 *
 * To add a device: create its folder in src/components/<device>-store/ and add one line
 * below, keyed by the product slug from src/lib/store-catalog.ts. Each block is loaded
 * only on its own product page (next/dynamic), so other pages stay light.
 */

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

type StoreExtras = { Docs?: ComponentType; Guide?: ComponentType; Media?: ComponentType; Buy?: ComponentType };

export const STORE_EXTRAS: Record<string, StoreExtras> = {
  // Upcoming product: subscribe form, documentation panel, and the schematic + how-to guide.
  "aura-emg": {
    Docs: dynamic(() => import("@/components/aura-emg-store/AuraEMGDocs")),
    Guide: dynamic(() => import("@/components/aura-emg-store/AuraEMGStoreGuide")),
    Buy: dynamic(() => import("@/components/aura-emg-store/AuraEMGSubscribe")),
  },
  "ironbci-32": {
    Docs: dynamic(() => import("@/components/ironbci-32-store/IronBCI32Docs")),
    Guide: dynamic(() => import("@/components/ironbci-32-store/IronBCI32StoreGuide")),
  },
  // Upcoming product: subscribe form instead of the purchase box.
  "octopus-headband": {
    Docs: dynamic(() => import("@/components/octopus-headband-store/OctopusHeadbandInfo")),
    Buy: dynamic(() => import("@/components/octopus-headband-store/OctopusHeadbandSubscribe")),
  },
  "neuroscience-kit": {
    Docs: dynamic(() => import("@/components/neuroscience-kit-store/NeuroscienceKitDocs")),
    Buy: dynamic(() => import("@/components/neuroscience-kit-store/NeuroscienceKitSubscribe")),
    Guide: dynamic(() => import("@/components/neuroscience-kit-store/NeuroscienceKitStoreGuide")),
  },
  "ironbci-128": {
    Docs: dynamic(() => import("@/components/ironbci128-store/IronBCI128Docs")),
    Buy: dynamic(() => import("@/components/ironbci128-store/IronBCI128Subscribe")),
    Guide: dynamic(() => import("@/components/ironbci128-store/IronBCI128StoreGuide")),
  },
  "ironbci-32-enclosure": {
    Docs: dynamic(() => import("@/components/ironbci32-enclosure-store/IronBCI32EnclosureDocs")),
    Media: dynamic(() => import("@/components/ironbci32-enclosure-store/IronBCI32EnclosureMedia"), { ssr: false }),
  },
  pieeg: {
    Docs: dynamic(() => import("@/components/pieeg8-store/PiEEG8Docs")),
    Guide: dynamic(() => import("@/components/pieeg8-store/PiEEG8StoreGuide")),
  },
  "pieeg-16": {
    Docs: dynamic(() => import("@/components/pieeg16-store/PiEEG16Docs")),
    Guide: dynamic(() => import("@/components/pieeg16-store/PiEEG16StoreGuide")),
  },
  "pieeg-24": {
    Docs: dynamic(() => import("@/components/pieeg24-store/PiEEG24Docs")),
    Guide: dynamic(() => import("@/components/pieeg24-store/PiEEG24StoreGuide")),
  },
  "pieeg-pi5-enclosure": {
    Docs: dynamic(() => import("@/components/pieeg-pi5-enclosure-store/PiEEGPi5EnclosureDocs")),
    Media: dynamic(() => import("@/components/pieeg-pi5-enclosure-store/PiEEGPi5EnclosureMedia"), { ssr: false }),
  },
  "octopus-16": {
    Docs: dynamic(() => import("@/components/octopus16-store/Octopus16Docs")),
    Guide: dynamic(() => import("@/components/octopus16-store/Octopus16StoreGuide")),
  },
  "octopus-16-enclosure": {
    Docs: dynamic(() => import("@/components/octopus16-enclosure-store/Octopus16EnclosureDocs")),
    Media: dynamic(() => import("@/components/octopus16-enclosure-store/Octopus16EnclosureMedia"), { ssr: false }),
  },
  "ironbci-16": {
    Docs: dynamic(() => import("@/components/ironbci16-store/IronBCI16Docs")),
    Guide: dynamic(() => import("@/components/ironbci16-store/IronBCI16StoreGuide")),
  },
  ironbci: {
    Docs: dynamic(() => import("@/components/ironbci8-store/IronBCIDocs")),
    Guide: dynamic(() => import("@/components/ironbci8-store/IronBCIStoreGuide")),
  },
  "pieeg-xr": {
    Docs: dynamic(() => import("@/components/pieegxr-store/PieegXRDocs")),
    Guide: dynamic(() => import("@/components/pieegxr-store/PieegXRStoreGuide")),
  },
  easyexg: {
    Docs: dynamic(() => import("@/components/easyexg-store/EasyEXGDocs")),
    Guide: dynamic(() => import("@/components/easyexg-store/EasyEXGStoreGuide")),
  },
  ardeeg: {
    Docs: dynamic(() => import("@/components/ardeeg-store/ArdEEGDocs")),
    Guide: dynamic(() => import("@/components/ardeeg-store/ArdEEGStoreGuide")),
  },
  // JNEEG has no interactive guide yet: documentation panel only.
  jneeg: {
    Docs: dynamic(() => import("@/components/jneeg-store/JNEEGDocs")),
  },
  // MicroBCI has no interactive guide yet: documentation panel only.
  microbci: {
    Docs: dynamic(() => import("@/components/microbci-store/MicroBCIDocs")),
  },
  "octobio-kit": {
    Docs: dynamic(() => import("@/components/octobio-store/OctoBioDocs")),
    Guide: dynamic(() => import("@/components/octobio-store/OctoBioStoreGuide")),
  },
};
