import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Calendar } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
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
      {destinations.map((dest) => (
        <Link
          key={dest.id}
          href={`/destinations/${dest.slug}`}
          className="group bg-white border border-[#E2DAD0] hover:border-[#BE5224]/50 rounded-2xl overflow-hidden flex flex-col shadow-[0_10px_28px_-14px_rgba(14,28,23,0.12)] hover:shadow-[0_24px_48px_-16px_rgba(14,28,23,0.2)] hover:-translate-y-1 transition-all duration-300"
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
            <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/70 via-transparent to-transparent" />
            <span className="absolute top-3.5 left-3.5 bg-[#0C1512]/88 text-white px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase">
              {dest.region}
            </span>
            <p className="absolute bottom-3 left-4 right-4 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#D6A24C]">
              {dest.country}
            </p>
          </div>
          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#121A17] group-hover:text-[#BE5224] transition-colors">
                {dest.name}
              </h2>
              <p className="mt-2 text-sm text-[#525E58] line-clamp-2 leading-relaxed">
                {dest.description}
              </p>
            </div>
            <div className="pt-3 border-t border-[#E2DAD0] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#525E58] truncate max-w-[65%]">
                <Calendar className="h-3.5 w-3.5 text-[#BE5224] shrink-0" />
                <span className="truncate">{dest.bestSeason}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#BE5224] shrink-0">
                Explore <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </Link>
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

      <section className="py-8 sm:py-12 lg:py-14">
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
