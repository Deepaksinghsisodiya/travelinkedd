import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import {
  getLiveDestinations,
  getLiveExpeditions,
  getLiveJournalPosts,
} from '@/lib/live-catalog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [expeditions, destinations, journalPosts] = await Promise.all([
    getLiveExpeditions(),
    getLiveDestinations(),
    getLiveJournalPosts(),
  ]);

  const staticRoutes = [
    '',
    '/about',
    '/about/founder',
    '/expeditions',
    '/expeditions/motorcycle',
    '/expeditions/4wd',
    '/expeditions/private',
    '/destinations',
    '/upcoming-tours',
    '/journal',
    '/travel-memories',
    '/tour-glimpses',
    '/gallery',
    '/contact',
    '/faqs',
    '/privacy-policy',
    '/terms-and-conditions',
    '/disclaimer',
  ].map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: new Date(),
  }));

  const expRoutes = expeditions.map((e) => ({
    url: `${siteConfig.url}/expeditions/${e.slug}`,
    lastModified: new Date(),
  }));

  const destRoutes = destinations.map((d) => ({
    url: `${siteConfig.url}/destinations/${d.slug}`,
    lastModified: new Date(),
  }));

  const journalRoutes = journalPosts.map((j) => ({
    url: `${siteConfig.url}/journal/${j.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...expRoutes, ...destRoutes, ...journalRoutes];
}
