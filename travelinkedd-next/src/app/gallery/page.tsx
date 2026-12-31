import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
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
    <div className="bg-[#F4F0E8]">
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

      <section className="section-py bg-topo-light">
        <Container className="space-y-8 sm:space-y-10">
          <GalleryLightboxGrid photos={photos} aspectClass="aspect-[4/3]" featuredFirst />

          <Reveal>
            <div className="relative bg-[#0C1512] bg-topo-dark text-white border border-white/10 rounded-2xl overflow-hidden shadow-[0_18px_40px_-20px_rgba(12,21,18,0.4)]">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
              />
              <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
                    Travelinkedd Expeditions
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold mt-1">
                    Explore Past Stories &amp; Live Routes
                  </h2>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
                  <Button href="/expeditions" variant="primary" size="sm" className="w-full sm:w-auto">
                    Explore Expeditions
                  </Button>
                  <Button href="/travel-memories" variant="light" size="sm" className="w-full sm:w-auto">
                    Travel Memories
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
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
