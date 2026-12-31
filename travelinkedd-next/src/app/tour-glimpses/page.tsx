import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { PageBanner } from '@/components/shared/PageBanner';
import { GalleryLightboxGrid } from '@/components/shared/GalleryLightboxGrid';
import { Button } from '@/components/atoms/Button';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';

export const metadata: Metadata = {
  title: 'Tour Glimpses',
  description:
    'Exclusive moments from Travelinkedd guided motorcycle and 4WD expeditions across the Himalayas, Nepal, Bhutan, Tibet, and Central Asia.',
};

async function LiveGlimpsesContent() {
  const site = await getLiveSiteConfig();
  const glimpses = site.gallerySection.items;

  return (
    <div className="bg-[#FAF8F4]">
      <PageBanner
        image="/images/expeditions/zanskar-full.jpg"
        imageAlt="Zanskar Valley tour glimpses"
        eyebrow={site.gallerySection.eyebrow}
        title="Tour Glimpses"
        description={site.gallerySection.summary}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Tour Glimpses' }]}
        actions={
          <Button href="/expeditions" variant="primary" size="sm">
            Explore Expeditions
          </Button>
        }
      />

      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <GalleryLightboxGrid photos={glimpses} aspectClass="aspect-[16/10]" />
        </Container>
      </section>
    </div>
  );
}

export default function TourGlimpsesPage() {
  const base = getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <PageBanner
          image="/images/expeditions/zanskar-full.jpg"
          imageAlt="Tour Glimpses"
          eyebrow={base.gallerySection.eyebrow}
          title="Tour Glimpses"
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Tour Glimpses' }]}
        />
      }
    >
      <LiveGlimpsesContent />
    </Suspense>
  );
}
