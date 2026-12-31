import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { PageBanner } from '@/components/shared/PageBanner';
import { GalleryLightboxGrid } from '@/components/shared/GalleryLightboxGrid';
import { Button } from '@/components/atoms/Button';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';

export const metadata: Metadata = {
  title: 'Expedition Photography Gallery',
  description:
    'Authentic photographs from Travelinkedd motorcycle and 4WD expeditions across Ladakh, Spiti, Mustang, Sikkim, Bhutan, and Kyrgyzstan.',
};

async function LiveGalleryContent() {
  const site = await getLiveSiteConfig();
  const photos = site.gallerySection.items;

  return (
    <div className="bg-[#FAF8F4]">
      <PageBanner
        image="/images/expeditions/tibet-real.jpg"
        imageAlt="Tibet high plateau photography"
        eyebrow={site.gallerySection.eyebrow}
        title={site.gallerySection.title || 'Expedition Photography'}
        description={site.gallerySection.summary}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Gallery' }]}
        actions={
          <Button href="/travel-memories" variant="light" size="sm">
            Travel Memories
          </Button>
        }
      />

      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <GalleryLightboxGrid photos={photos} aspectClass="aspect-[4/3]" />
        </Container>
      </section>
    </div>
  );
}

export default function GalleryPage() {
  const base = getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <PageBanner
          image="/images/expeditions/tibet-real.jpg"
          imageAlt="Expedition Gallery"
          eyebrow={base.gallerySection.eyebrow}
          title={base.gallerySection.title}
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Gallery' }]}
        />
      }
    >
      <LiveGalleryContent />
    </Suspense>
  );
}
