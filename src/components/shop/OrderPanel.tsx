import { formatMoneyUsd, type CompletedOrderReceipt } from "@/lib/direct-checkout";
import { getShopProduct, isShopProduct } from "@/lib/shop/products";
import { Pic } from "./ui";

export function AskLine() {
  return (
    <p className="text-[15px] leading-[22px]">
      A question?{" "}
      <a href="mailto:pieeg@pieeg.com" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2">
        pieeg@pieeg.com
      </a>
    </p>
  );
}

/** The order as Stripe charged it. */
export function OrderPanel({ receipt }: { receipt: CompletedOrderReceipt }) {
  const { lines, shippingAddress: to } = receipt;
  const small = "flex justify-between gap-4 text-[15px] leading-[22px]";
  return (
    <section aria-labelledby="order-title" className="min-w-0 rounded-[14px] bg-shop-surface p-5 lg:p-7">
      <h2 id="order-title" className="mb-3 text-[22px] leading-7 font-semibold">
        Your order
      </h2>
      <ul>
        {lines.map((line) => {
          const product = isShopProduct(line.slug) ? getShopProduct(line.slug) : null;
          return (
            <li key={line.slug} className="flex items-center gap-3.5 border-t border-shop-line py-3">
              {product && <Pic file={product.image} sizes="64px" className="h-14 w-16 shrink-0" />}
              <span className="min-w-0 flex-1">
                {line.quantity} × {product?.name ?? line.name}
              </span>
              <span>{formatMoneyUsd(line.lineTotalUsd)}</span>
            </li>
          );
        })}
      </ul>
      <dl className="grid gap-1.5 border-t border-shop-line pt-3.5">
        <div className={small}>
          <dt className="text-shop-soft">Shipping, {receipt.shipping.label}</dt>
          <dd>{formatMoneyUsd(receipt.shippingUsd)}</dd>
        </div>
        {receipt.taxUsd > 0 && (
          <div className={small}>
            <dt className="text-shop-soft">{receipt.taxLabel}</dt>
            <dd>{formatMoneyUsd(receipt.taxUsd)}</dd>
          </div>
        )}
        <div className="mt-1.5 flex justify-between gap-4 border-t border-shop-line pt-3.5 text-xl leading-7 font-semibold">
          <dt>Total</dt>
          <dd>{formatMoneyUsd(receipt.totalUsd)}</dd>
        </div>
      </dl>
      <div className="mt-4 border-t border-shop-line pt-4 text-[15px] leading-[22px]">
        <p className="text-shop-soft">Order {receipt.orderRef}, on its way to</p>
        <address className="mt-0.5 not-italic">
          {[receipt.customerName, receipt.organization, to.line1, to.line2, [to.postalCode, to.city].filter(Boolean).join(" "), to.state, to.countryName]
            .filter(Boolean)
            .join(", ")}
        </address>
        {receipt.poReference && <p className="mt-1">Your reference: {receipt.poReference}</p>}
        {receipt.taxId && <p className="mt-1">VAT or tax ID: {receipt.taxId}</p>}
      </div>
      <div className="mt-2">
        <AskLine />
      </div>
    </section>
  );
}
