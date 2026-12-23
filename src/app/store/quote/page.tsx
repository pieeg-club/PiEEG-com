import type { Metadata } from "next";
import { QuotePage } from "@/components/shop/QuotePage";

export const metadata: Metadata = {
  title: "Get a Quote for Your Lab — PiEEG Store",
  description:
    "Request a PDF quote and pro-forma invoice for PiEEG boards, EEG caps and kits. For universities, labs and companies. Volume discounts from 11 boards. Reply within 24 hours.",
  alternates: { canonical: "https://pieeg.com/store/quote" },
};

export default function Page() {
  return <QuotePage />;
}
