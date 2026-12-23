import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, ExternalLink, ShoppingCart } from "lucide-react";
import { getStoreProduct, SITE_ORIGIN } from "@/lib/store-catalog";

const product = (slug: string) => {
  const found = getStoreProduct(slug);
  if (!found) throw new Error(`Unknown store product: ${slug}`);
  return found;
};

export function guideMetadata(slug: string): Metadata {
  const { name, tagline, summary, heroImage } = product(slug);
  const title = `${name} Setup Guide: Where to Use It and How to Set It Up | PiEEG`;
  return {
    title,
    description: `${tagline} ${summary}`.slice(0, 300),
    alternates: { canonical: `${SITE_ORIGIN}/hardware/${slug}` },
    openGraph: { title, description: tagline, images: [{ url: heroImage, alt: name }] },
  };
}

const CRUMB = "hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors";
const BUTTON = "inline-flex items-center gap-2.5 px-8 py-4 rounded-xl font-bold text-base transition-all duration-200";

/** /hardware/<slug> for the products whose interactive guide used to be on their store page. */
export function HardwareGuidePage({ slug, children }: { slug: string; children: React.ReactNode }) {
  const { name, eyebrow, tagline, channels, platform, signals, heroImage, githubUrl, storePath } = product(slug);
  const facts = [
    ["Channels", channels],
    ["Platform", platform],
    ["Signals", signals.join(" · ")],
  ];
  return (
    <main className="flex-1">
      <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          <Link href="/" className={CRUMB}>
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link href="/hardware" className={CRUMB}>
            Hardware
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-zinc-900 dark:text-zinc-100 font-medium">{name}</span>
        </nav>
      </div>

      <section className="relative bg-zinc-950 overflow-hidden">
        <div className="absolute inset-0 opacity-30 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-size-[48px_48px]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div className="min-w-0">
            <p className="inline-flex px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              {eyebrow}
            </p>
            <h1 className="title-hero text-white mb-4">{name}</h1>
            <p className="text-xl text-zinc-300 mb-10 leading-relaxed max-w-lg">{tagline}</p>
            <dl className="grid sm:grid-cols-3 gap-3 mb-10">
              {facts.map(([label, value]) => (
                <div key={label} className="px-4 py-3 rounded-xl bg-white/5 border border-white/10">
                  <dt className="text-[11px] uppercase tracking-widest text-zinc-400 mb-0.5">{label}</dt>
                  <dd className="text-sm font-bold text-white leading-tight">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-4">
              <Link href={storePath} className={`${BUTTON} bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90`}>
                <ShoppingCart className="w-5 h-5" />
                See it in the store
              </Link>
              {githubUrl && (
                <a href={githubUrl} target="_blank" rel="noopener noreferrer" className={`${BUTTON} border border-white/20 bg-white/5 text-white hover:bg-white/10`}>
                  GitHub
                  <ExternalLink className="w-4 h-4 opacity-60" />
                </a>
              )}
            </div>
          </div>
          <div className="relative w-full max-w-md mx-auto aspect-square rounded-3xl bg-white/[0.03] border border-white/10 p-10">
            <Image src={heroImage} alt={name} width={528} height={528} loading="eager" sizes="(min-width: 1024px) 448px, 90vw" className="object-contain w-full h-full drop-shadow-2xl" />
          </div>
        </div>
      </section>

      {children}
    </main>
  );
}
