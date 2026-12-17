"use client";

/** Neuroscience Education Kit subscribe form: replaces the purchase box on /store/neuroscience-kit. */

import UpcomingSubscribe from "@/components/upcoming-store/UpcomingSubscribe";

export default function NeuroscienceKitSubscribe() {
  return (
    <UpcomingSubscribe
      product="Neuroscience Education Kit"
      intro="Be the first to know when the PiEEG Neuroscience Education Kit is ready to order. Price and the order date go to subscribers first."
      footnote="One email when it's ready — no spam. The kit is in final preparation; contents may change slightly."
    />
  );
}
