import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Calendar } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { PageBanner } from '@/components/shared/PageBanner';
import { getLiveDestinations } from '@/lib/live-catalog';
import { isDynamicMediaUrl } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Destinations',
  description:
    'Explore Travelinkedd expedition destinations across India, Nepal, Bhutan, Tibet, Kyrgyzstan, Mongolia, and North Thailand.',
};

async function LiveDestinationsGrid() {
  const destinations = await getLiveDestinations();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
      {destinations.map((dest, idx) => (
        <Reveal key={dest.id} delay={Math.min(idx * 0.05, 0.25)}>
          <Link
            href={`/destinations/${dest.slug}`}
            className="group h-full bg-white border border-[#E2DAD0] hover:border-[#BE5224]/50 rounded-2xl overflow-hidden flex flex-col shadow-[0_12px_30px_-16px_rgba(14,28,23,0.14)] hover:shadow-[0_24px_48px_-16px_rgba(14,28,23,0.24)] hover:-translate-y-1 transition-all duration-300"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#0C1512]">
              <Image
                src={dest.heroImage}
                alt={dest.name}
                fill
                unoptimized={isDynamicMediaUrl(dest.heroImage)}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/76 via-transparent to-transparent" />
              <span className="absolute top-3.5 left-3.5 bg-[#08100D]/72 backdrop-blur-md border border-white/15 text-white px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase">
                {dest.region}
              </span>
              <p className="absolute bottom-3 left-4 right-4 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E8BE72]">
                {dest.country}
              </p>
            </div>
            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#121A17] group-hover:text-[#BE5224] transition-colors">
                  {dest.name}
                </h2>
                <p className="mt-2 text-sm text-[#525E58] break-words leading-relaxed">
                  {dest.description}
                </p>
              </div>
              <div className="pt-3 border-t border-[#E2DAD0] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-start gap-1.5 text-[#525E58] min-w-0">
                  <Calendar className="h-3.5 w-3.5 text-[#BE5224] shrink-0 mt-0.5" />
                  <span className="break-words leading-snug">{dest.bestSeason}</span>
                </span>
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#BE5224] shrink-0">
                  Explore
                  <span className="h-8 w-8 rounded-full bg-[#F4F0E8] group-hover:bg-[#BE5224] group-hover:text-white inline-flex items-center justify-center transition-colors">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </div>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export default function DestinationsPage() {
  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/expeditions/pangong.jpg"
        imageAlt="Pangong Tso lake in Ladakh"
        eyebrow="Across the Himalayas & Central Asia"
        title="Our Expedition Destinations"
        description="Select a region to explore route highlights, best riding and driving seasons, and curated departures."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Destinations' }]}
      />

      <section className="section-py bg-topo-light">
        <Container>
          <Suspense
            fallback={
              <div className="p-8 bg-white border border-[#E2DAD0] rounded-2xl text-sm text-[#525E58]">
                Loading destinations...
              </div>
            }
          >
            <LiveDestinationsGrid />
          </Suspense>
        </Container>
      </section>
    </div>
  );
}
