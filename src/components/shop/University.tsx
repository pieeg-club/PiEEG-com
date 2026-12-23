import Link from "next/link";
import { BTN, Cover, H2, WRAP } from "./ui";

const FACTS = [
  ["More than 10 boards", "5% off"],
  ["More than 35 boards", "10% off"],
  ["More than 60 boards", "15% off"],
  ["Purchase orders", "Pro-forma invoice"],
  ["Research", "Cited in 11 academic papers"],
];

/** Discounts, purchase orders and the way to a quote. */
export function University() {
  return (
    <section id="university" aria-labelledby="university-title" className={`${WRAP} scroll-mt-4 pt-12 md:pt-14`}>
      <div className="overflow-hidden rounded-[14px] bg-shop-surface lg:grid lg:grid-cols-2">
        <div className="relative h-60 md:h-80 lg:h-auto lg:min-h-[440px]">
          <Cover file="scene-bench.jpg" alt="Five PiEEG boards lined up on a lab bench" sizes="(min-width: 1024px) 50vw, 100vw" position="30% 50%" />
        </div>
        <div className="flex flex-col justify-center px-5 py-6 md:p-14">
          <h2 id="university-title" className={`${H2} mb-2.5`}>
            Buying for a university?
          </h2>
          <p className="mb-4 text-base leading-6 text-shop-body md:mb-[22px] md:text-lg md:leading-[27px]">
            Join 100+ universities and labs, including ETH Zürich, Imperial College London, the University of Tokyo and McGill.
          </p>
          <dl>
            {FACTS.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-4 border-b border-shop-line py-[13px] text-base leading-[26px] md:text-lg">
                <dt className="font-semibold">{name}</dt>
                <dd className="text-right text-shop-body">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 md:mt-7">
            <Link href="/store/quote" className={`${BTN.ink} min-h-[46px] w-full px-8 text-base md:w-auto`}>
              Get a quote
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
