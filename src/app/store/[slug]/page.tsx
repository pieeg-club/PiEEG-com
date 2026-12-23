import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllStoreProducts,
  getStoreProduct,
  getStoreProductPriceDisplay,
  buildStoreProductJsonLd,
  SITE_ORIGIN,
} from "@/lib/store-catalog";
import {
  applyLiveAvailabilityToProduct,
  getLiveAvailability,
} from "@/lib/store-availability";
import { CategoryPage } from "@/components/shop/CategoryPage";
import { FlagshipPage } from "@/components/shop/FlagshipPage";
import { ProductPage } from "@/components/shop/ProductPage";
import { CATEGORIES, getCategory } from "@/lib/shop/categories";
import { flagshipFaq } from "@/lib/shop/faq";
import { productFaq } from "@/lib/shop/product-pages";
import { getShopProduct } from "@/lib/shop/products";
import { isFlagship } from "@/lib/shop/routes";
import { getOutOfStock } from "@/lib/shop/stock";

export const revalidate = 1800;

export function generateStaticParams() {
  return [...CATEGORIES, ...getAllStoreProducts()].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (category) {
    const title = `${category.title} — EEG & Biosignal Hardware | PiEEG Store`;
    const description = `${category.text} ${category.intro}`;
    const url = `${SITE_ORIGIN}/store/${slug}`;
    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: { title, description, url, siteName: "PiEEG Store", images: [`/shop/${category.photo}`], type: "website" },
    };
  }
  const product = getStoreProduct(slug);

  if (!product) {
    return {
      title: "Product Not Found — PiEEG Store",
    };
  }

  const priceDisplay = getStoreProductPriceDisplay(product);
  const priceSuffix = typeof product.price === "number" ? ` (${priceDisplay} USD)` : "";
  const title = `Buy ${product.name}${priceSuffix} — ${product.eyebrow} | PiEEG Store`;
  const description = `${product.tagline} ${product.summary}`;
  const canonicalUrl = `${SITE_ORIGIN}${product.storePath}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `Buy ${product.name}${priceSuffix} — PiEEG Official Store`,
      description: product.tagline,
      url: canonicalUrl,
      siteName: "PiEEG Store",
      images: [
        {
          url: product.heroImage,
          width: 1200,
          height: 630,
          alt: `${product.name} — ${product.eyebrow}`,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Buy ${product.name}${priceSuffix} | PiEEG Store`,
      description: product.tagline,
      images: [product.heroImage],
    },
  };
}

export default async function StoreProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (category) return <CategoryPage category={category} outOfStock={await getOutOfStock()} />;

  const baseProduct = getStoreProduct(slug);
  if (!baseProduct) {
    notFound();
  }

  const outOfStock = await getOutOfStock();
  const live = applyLiveAvailabilityToProduct(baseProduct, await getLiveAvailability());
  // The structured data says what the page says: the same questions, and nothing is in stock before it is on sale
  const jsonLd = buildStoreProductJsonLd({
    ...live,
    faqs: (isFlagship(slug) ? flagshipFaq(slug) : productFaq(slug)).map(([q, a]) => ({ q, a })),
    ...(getShopProduct(slug).sale === "very-soon" && { availability: "ComingSoon", elecrowUrl: undefined }),
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {isFlagship(slug) ? <FlagshipPage slug={slug} outOfStock={outOfStock} /> : <ProductPage live={live} outOfStock={outOfStock} />}
    </>
  );
}
