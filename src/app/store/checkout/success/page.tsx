"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AskLine, OrderPanel } from "@/components/shop/OrderPanel";
import { ShopHeader } from "@/components/shop/ShopHeader";
import { BTN, WRAP } from "@/components/shop/ui";
import { fetchDirectOrderStatus, getPrimaryDirectProduct, type CompletedOrderReceipt } from "@/lib/direct-checkout";
import { trackStripePurchase } from "@/lib/analytics";
import { removePaid } from "@/lib/shop/cart";

function CheckoutSuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const demoReceipt = searchParams.get("demo_receipt");

  const hasOrder = Boolean(sessionId || demoReceipt);

  const [receipt, setReceipt] = useState<CompletedOrderReceipt | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!hasOrder) return;
    fetchDirectOrderStatus({ sessionId, demoReceipt })
      .then((data) => (data.receipt ? setReceipt(data.receipt) : setFailed(true)))
      .catch(() => setFailed(true));
  }, [hasOrder, sessionId, demoReceipt]);

  useEffect(() => {
    if (receipt) {
      trackStripePurchase(receipt);
      removePaid(receipt.orderRef, receipt.lines.map(({ slug, quantity }) => ({ slug, qty: quantity })));
    }
  }, [receipt]);

  if (hasOrder && !receipt && !failed) return <Waiting />;

  if (!receipt) {
    return (
      <Frame>
        <h1 className={TITLE}>We cannot show this order.</h1>
        <p className="max-w-[640px] text-[17px] leading-[25px] text-shop-body lg:text-xl lg:leading-[29px]">
          If you paid, your receipt is in your email.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5">
          <Link href="/store" className={`${BTN.ink} min-h-[46px] px-6 text-base`}>
            Back to the store
          </Link>
          <AskLine />
        </div>
      </Frame>
    );
  }

  const { lines, mode, shipping } = receipt;
  const guide = getPrimaryDirectProduct(lines)?.hardwarePath || "/hardware";
  const pieces = lines.reduce((n, line) => n + line.quantity, 0);
  const steps = [
    ["We pack your order", pieces > 1 ? "Everything leaves together." : `It leaves with ${shipping.label}.`],
    ["You get a tracking link", "By email, when the parcel leaves."],
    ["Get ready while you wait", "Read the setup guide and try the free app with no hardware."],
  ];

  return (
    <Frame>
      <div className="grid items-start gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,6fr)_minmax(340px,4fr)]">
        <div className="min-w-0">
          <span className="mb-5 flex size-14 items-center justify-center rounded-full bg-shop-ok">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#fff" strokeWidth="3" aria-hidden="true">
              <path d="M6 15l6 6L23 8" />
            </svg>
          </span>
          <h1 className={TITLE}>Thank you. Your order is in.</h1>
          <p className="text-[17px] leading-[25px] text-shop-body lg:text-xl lg:leading-[29px]">
            {mode === "demo" ? "This is a test order. Nothing was charged." : "Your receipt and invoice are in your email."}
          </p>
          <h2 className="mt-8 mb-1.5 text-2xl leading-[30px] font-semibold lg:mt-11">What happens now</h2>
          <ol>
            {steps.map(([title, text], i) => (
              <li key={title} className="flex gap-4 border-b border-shop-line py-4">
                <strong aria-hidden="true" className="w-6 shrink-0 text-lg leading-[26px] font-semibold">
                  {i + 1}
                </strong>
                <span>
                  <strong className="block text-lg leading-[26px] font-semibold">{title}</strong>
                  <span className="text-shop-soft">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link href={guide} className={`${BTN.ink} min-h-[46px] px-6 text-base`}>
              Open the setup guide
            </Link>
            <Link href="/cloud" className={`${BTN.white} min-h-[46px] px-[22px] text-base`}>
              Try the free app
            </Link>
          </div>
        </div>
        <OrderPanel receipt={receipt} />
      </div>
      {mode === "demo" && <DemoOrderSheet receipt={receipt} />}
    </Frame>
  );
}

const TITLE = "mb-2 text-[34px] leading-[38px] font-semibold tracking-[-0.03em] text-balance lg:text-[56px] lg:leading-[60px]";

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ShopHeader />
      <main className="shop flex-1 bg-white text-base leading-6 text-shop-ink">
        <div className={`${WRAP} pt-7 pb-12 lg:pt-14 lg:pb-20`}>{children}</div>
      </main>
    </>
  );
}

function Waiting() {
  return (
    <Frame>
      <p role="status" className="py-24 text-center text-lg text-shop-soft">
        Loading your order…
      </p>
    </Frame>
  );
}

/** Test orders only: what the backend sends to PiEEG so the order can be placed at Elecrow. */
function DemoOrderSheet({ receipt }: { receipt: CompletedOrderReceipt }) {
  const [copied, setCopied] = useState(false);
  const skuLines = receipt.lines
    .map((l) => `- ${l.quantity}x ${l.sku} (${l.name}) [${l.lineWeightGrams}g]`)
    .join("\n");
  const addr = receipt.shippingAddress;
  const sheet = [
    `=== ELECROW DROPSHIPPING ORDER SHEET (${receipt.orderRef}) ===`,
    `Order Portal: https://www.elecrow.com/dropshipping/index/index`,
    `Selected Carrier: ${receipt.shipping.rawCarrier}`,
    `Elecrow Dropship Fee Est.: $${receipt.shippingUsd.toFixed(2)} USD (Parcel: ${receipt.totalWeightGrams}g)`,
    ``,
    `ITEMS TO DISPATCH:`,
    skuLines,
    ``,
    `RECIPIENT SHIPPING DETAILS:`,
    `Name: ${receipt.customerName}`,
    ...(receipt.organization ? [`Organization: ${receipt.organization}`] : []),
    `Phone: ${receipt.customerPhone}`,
    `Email: ${receipt.customerEmail}`,
    `Address 1: ${addr.line1}`,
    ...(addr.line2 ? [`Address 2: ${addr.line2}`] : []),
    `City: ${addr.city}`,
    ...(addr.state ? [`State/Region: ${addr.state}`] : []),
    `Postal Code: ${addr.postalCode}`,
    `Country: ${addr.countryName} (${addr.country})`,
    ...(receipt.poReference ? [`PO / Lab Ref: ${receipt.poReference}`] : []),
    ...(receipt.taxId ? [`Customer Tax/VAT ID: ${receipt.taxId}`] : []),
  ].join("\n");
  return (
    <section className="mt-12 rounded-[14px] border border-shop-line-strong p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Test order: the sheet for Elecrow</h2>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(sheet);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          }}
          className={`${BTN.white} min-h-11 px-4 text-[15px]`}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto rounded-lg bg-shop-surface p-4 text-xs leading-relaxed">{sheet}</pre>
    </section>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<Waiting />}>
      <CheckoutSuccessInner />
    </Suspense>
  );
}
