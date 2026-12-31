import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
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
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <SectionHeading
            eyebrow={site.gallerySection.eyebrow}
            title="Tour Glimpses"
            description={site.gallerySection.summary}
          />
          <Button href="/expeditions" variant="primary">
            Explore Expeditions
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {glimpses.map((item, idx) => (
            <figure key={`${item.src}-${idx}`} className="group bg-white border border-[#DDD6C9] overflow-hidden">
              <div className="relative aspect-[16/10] overflow-hidden bg-[#14241B]">
                <Image
                  src={item.src}
                  alt={item.caption}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <figcaption className="px-5 py-3.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#141714]">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </div>
  );
}

export default function TourGlimpsesPage() {
  const base = getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <div className="pt-36 pb-24 bg-[#F8F6F1]">
          <Container>
            <SectionHeading eyebrow={base.gallerySection.eyebrow} title="Tour Glimpses" />
          </Container>
        </div>
      }
    >
      <LiveGlimpsesContent />
    </Suspense>
  );
}
