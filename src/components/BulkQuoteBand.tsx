import Link from "next/link";
import { ArrowRight } from "lucide-react";

const TIERS = [
  ["More than 10 boards", "5% off"],
  ["More than 35 boards", "10% off"],
  ["More than 60 boards", "15% off"],
];

/** Volume prices on /hardware. Old links to #bulk-orders land here; the form itself is /store/quote. */
export function BulkQuoteBand() {
  return (
    <section id="bulk-orders" className="scroll-mt-24 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-6 sm:p-10 lg:grid-cols-2">
          <div>
            <h2 className="title-section mb-3">Buying for a university or a lab?</h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-6">
              Boards of any type count together. Ask for a quote and we send it with a pro-forma invoice within 24 hours. We accept purchase orders.
            </p>
            <Link
              href="/store/quote"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-semibold hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-colors"
            >
              Get a quote
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <dl className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {TIERS.map(([boards, discount]) => (
              <div key={boards} className="flex justify-between gap-4 py-3.5">
                <dt className="font-semibold">{boards}</dt>
                <dd>{discount}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
