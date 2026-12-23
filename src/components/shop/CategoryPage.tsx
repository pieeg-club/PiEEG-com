import Link from "next/link";
import { CATEGORIES, type Category } from "@/lib/shop/categories";
import { CartBar } from "./BottomBar";
import { ProductCard } from "./ProductCard";
import { ShopShell } from "./ShopShell";
import { BTN, Cover, H2, WRAP } from "./ui";
import { University } from "./University";

export function CategoryPage({ category, outOfStock }: { category: Category; outOfStock: string[] }) {
  const { slug, title, text, intro, photo, position, products } = category;
  return (
    <ShopShell outOfStock={outOfStock} category={slug}>
      <main className="shop flex-1 bg-white text-base leading-6 text-shop-ink">
        <div className="relative h-[300px] overflow-hidden bg-shop-ink text-white md:h-[380px]">
          <Cover file={photo} sizes="100vw" position={position} preload />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(23,18,15,0)_10%,rgba(23,18,15,0.88)_70%)] md:bg-[linear-gradient(90deg,rgba(23,18,15,0.94)_14%,rgba(23,18,15,0.7)_42%,rgba(23,18,15,0)_74%)]" />
          <div className="absolute inset-x-4 bottom-6 md:right-auto md:bottom-14 md:left-[max(32px,calc(50%-656px))] md:max-w-[620px]">
            <h1 className="mb-2 text-[34px] leading-[38px] font-semibold tracking-[-0.03em] text-balance md:text-[56px] md:leading-[60px]">{title}</h1>
            <p className="text-[17px] leading-6 md:text-xl md:leading-7">{text}</p>
          </div>
        </div>
        <div className={`${WRAP} pt-6 md:pt-10`}>
          <p className="mb-[18px] text-[17px] leading-[25px] md:mb-6 md:text-xl md:leading-[29px]">{intro}</p>
          <ProductGrid slugs={products} />
        </div>
        {slug === "caps" && <CapTable />}
        <University />
        <KeepLooking current={slug} />
      </main>
      <CartBar />
    </ShopShell>
  );
}

const CAP_FOR: [boards: string, cap: string, slug: string][] = [
  ["IronBCI-32", "32-channel wet cap", "32ch-wet-cap"],
  ["PiEEG-16", "16-channel cap", "16ch-cap"],
  ["Octopus 16", "16-channel cap, optional", "16ch-cap"],
  ["PiEEG-8, IronBCI, ardEEG, MicroBCI, JNEEG", "8-channel dry or wet cap", "8ch-dry-cap"],
  ["PiEEG-24", "32-channel wet cap", "32ch-wet-cap"],
];

function CapTable() {
  const cell = "border-b border-shop-line text-left";
  return (
    <section aria-labelledby="fits-title" className={`${WRAP} pt-12 md:pt-[72px]`}>
      <h2 id="fits-title" className={H2}>
        Which cap fits my board?
      </h2>
      <table className="mt-4 w-full border-separate border-spacing-0 text-[17px] leading-6">
        <tbody>
          {CAP_FOR.map(([boards, cap, slug]) => (
            <tr key={boards}>
              <th scope="row" className={`${cell} py-4 pr-4 font-medium`}>
                {boards}
              </th>
              <td className={cell}>
                <Link href={`/store/${slug}`} className="block py-4 font-semibold underline underline-offset-2">
                  {cap}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function ProductGrid({ slugs }: { slugs: string[] }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 md:gap-5 lg:grid-cols-4">
      {slugs.map((slug) => (
        <ProductCard key={slug} slug={slug} compact />
      ))}
    </div>
  );
}

export function KeepLooking({ current }: { current?: string }) {
  return (
    <nav aria-labelledby="more-title" className={`${WRAP} pt-12 pb-14 md:pt-[72px] md:pb-20`}>
      <h2 id="more-title" className={H2}>
        Keep looking
      </h2>
      <ul className="mt-[18px] flex flex-wrap gap-2.5">
        {CATEGORIES.filter((c) => c.slug !== current).map(({ slug, label }) => (
          <li key={slug}>
            <Link href={`/store/${slug}`} className={`${BTN.white} min-h-12 !rounded-full px-[22px] text-base`}>
              {label}
            </Link>
          </li>
        ))}
        {current && (
          <li>
            <Link href="/store/all" className={`${BTN.ink} min-h-12 !rounded-full px-[22px] text-base`}>
              All products
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
