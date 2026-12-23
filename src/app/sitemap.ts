import fs from 'fs';
import path from 'path';
import type { MetadataRoute } from 'next';
import { getAllNews } from '@/lib/news';
import { getAllTutorials } from '@/lib/tutorials';
import { getAllGuides } from '@/lib/guides';
import { CATEGORIES } from '@/lib/shop/categories';
import { getAllStoreProducts } from '@/lib/store-catalog';
import {
  getAllOpenIdeas,
  getHighlightedCommunityBuilds,
} from '@/lib/open-ideas';

const BASE_URL = 'https://pieeg.com';

// Top-level routes that map to a static page (src/app/<route>/page.tsx).
const STATIC_ROUTES = [
  '',
  'about',
  'agent',
  'browser',
  'cloud',
  'community',
  'community/discussions',
  'community/thingiverse-contest',
  'community/kaggle',
  'community/open-ideas',
  'community/hackathons',
  'contact',
  'examples',
  'explore',
  'hardware',
  'store',
  'store/all',
  ...CATEGORIES.map(({ slug }) => `store/${slug}`),
  'store/quote',
  'job',
  'liability',
  'live',
  'news',
  'guides',
  'partnership',
  'server',
  'support',
  'tutorials',
  'xr',
];

// Auto-discover hardware product pages: any src/app/hardware/<product>/page.tsx.
function getHardwareSlugs(): string[] {
  const hardwareDir = path.join(process.cwd(), 'src/app/hardware');
  try {
    return fs
      .readdirSync(hardwareDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .filter((entry) =>
        fs.existsSync(path.join(hardwareDir, entry.name, 'page.tsx'))
      )
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: route ? `${BASE_URL}/${route}` : BASE_URL,
    lastModified: now,
    changeFrequency: route === '' || route === 'news' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.7,
  }));

  const hardwareEntries: MetadataRoute.Sitemap = getHardwareSlugs().map(
    (slug) => ({
      url: `${BASE_URL}/hardware/${slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  );

  const storeEntries: MetadataRoute.Sitemap = getAllStoreProducts().map(
    (product) => ({
      url: `${BASE_URL}${product.storePath}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    })
  );

  const newsEntries: MetadataRoute.Sitemap = getAllNews().map((article) => ({
    url: `${BASE_URL}/news/${article.slug}`,
    lastModified: article.date ? new Date(article.date) : now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const tutorialEntries: MetadataRoute.Sitemap = getAllTutorials().map(
    (tutorial) => ({
      url: `${BASE_URL}/tutorials/${tutorial.slug}`,
      lastModified: tutorial.date ? new Date(tutorial.date) : now,
      changeFrequency: 'monthly',
      priority: 0.6,
    })
  );

  const guideEntries: MetadataRoute.Sitemap = getAllGuides().map((guide) => ({
    url: `${BASE_URL}/guides/${guide.slug}`,
    lastModified: guide.updated ? new Date(guide.updated) : now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const openIdeaEntries: MetadataRoute.Sitemap = getAllOpenIdeas().map(
    (idea) => ({
      url: `${BASE_URL}/community/open-ideas/${idea.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  );

  const highlightedBuildEntries: MetadataRoute.Sitemap =
    getHighlightedCommunityBuilds().map((build) => ({
      url: `${BASE_URL}/community/open-ideas/${build.slug}`,
      lastModified: build.date ? new Date(build.date) : now,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  return [
    ...staticEntries,
    ...storeEntries,
    ...hardwareEntries,
    ...newsEntries,
    ...tutorialEntries,
    ...guideEntries,
    ...openIdeaEntries,
    ...highlightedBuildEntries,
  ];
}
