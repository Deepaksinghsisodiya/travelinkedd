import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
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
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow={site.gallerySection.eyebrow}
          title={site.gallerySection.title || 'Expedition Photography'}
          description={site.gallerySection.summary}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {photos.map((photo, idx) => (
            <figure
              key={`${photo.src}-${idx}`}
              className="bg-white border border-[#DDD6C9] overflow-hidden group"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#14241B]">
                <Image
                  src={photo.src}
                  alt={photo.caption}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <figcaption className="px-4 py-3 text-xs font-medium tracking-wider uppercase text-[#525852]">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </div>
  );
}

export default function GalleryPage() {
  const base = getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <div className="pt-36 pb-24 bg-[#F8F6F1]">
          <Container>
            <SectionHeading eyebrow={base.gallerySection.eyebrow} title={base.gallerySection.title} />
          </Container>
        </div>
      }
    >
      <LiveGalleryContent />
    </Suspense>
  );
}
