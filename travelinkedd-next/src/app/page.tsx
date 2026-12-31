import React, { Suspense } from 'react';
import { HeroSection } from '@/components/sections/home/HeroSection';
import { TrustCredentialsBar } from '@/components/shared/TrustCredentialsBar';
import { HomeSectionsTop } from '@/components/sections/home/HomeSectionsTop';
import { HomeSectionsBottom } from '@/components/sections/home/HomeSectionsBottom';
import {
  getLiveDestinations,
  getLiveExpeditions,
  getLiveSiteConfig,
  getLiveTestimonials,
} from '@/lib/live-catalog';

async function LiveHero() {
  const [siteData, expeditions] = await Promise.all([
    getLiveSiteConfig(),
    getLiveExpeditions(),
  ]);
  return (
    <HeroSection
      heroData={siteData.hero}
      youtubeVideoId={siteData.brand.founder.youtubeVideoId}
      expeditions={expeditions}
      showQuickFinder={siteData.features.showQuickFinder}
    />
  );
}

async function LiveHomeSectionsTop() {
  const [liveExpeditions, liveSiteData, liveDestinations] = await Promise.all([
    getLiveExpeditions(),
    getLiveSiteConfig(),
    getLiveDestinations(),
  ]);
  return (
    <HomeSectionsTop
      liveExpeditions={liveExpeditions}
      liveSiteData={liveSiteData}
      liveDestinations={liveDestinations}
    />
  );
}

async function LiveHomeSectionsBottom() {
  const [testimonials, siteData] = await Promise.all([
    getLiveTestimonials(),
    getLiveSiteConfig(),
  ]);
  return <HomeSectionsBottom liveTestimonials={testimonials} liveSiteData={siteData} />;
}

async function LiveTrustBar() {
  const siteData = await getLiveSiteConfig();
  if (!siteData.features.showTrustBar) return null;
  return (
    <TrustCredentialsBar
      partnerBadge={siteData.brand.partnerBadge}
      experienceYears={siteData.brand.experienceYears}
      legalName={siteData.brand.legalName}
    />
  );
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<HeroSection />}>
        <LiveHero />
      </Suspense>
      <Suspense fallback={<TrustCredentialsBar />}>
        <LiveTrustBar />
      </Suspense>
      <Suspense fallback={<HomeSectionsTop />}>
        <LiveHomeSectionsTop />
      </Suspense>
      <Suspense fallback={<HomeSectionsBottom />}>
        <LiveHomeSectionsBottom />
      </Suspense>
    </>
  );
}
