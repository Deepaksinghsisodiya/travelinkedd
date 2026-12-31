import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { getLiveDestinations } from '@/lib/live-catalog';

export const metadata: Metadata = {
  title: 'Destinations',
  description:
    'Explore Travelinkedd expedition destinations across India, Nepal, Bhutan, Tibet, Kyrgyzstan, Mongolia, and North Thailand.',
};

async function LiveDestinationsGrid() {
  const destinations = await getLiveDestinations();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
      {destinations.map((dest) => (
        <Link
          key={dest.id}
          href={`/destinations/${dest.slug}`}
          className="group bg-white border border-[#DDD6C9] overflow-hidden flex flex-col"
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-[#14241B]">
            <Image
              src={dest.heroImage}
              alt={dest.name}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C85A28]">
                {dest.country} • {dest.region}
              </p>
              <h2 className="font-display text-xl font-medium mt-1 text-[#141714] group-hover:text-[#C85A28] transition-colors">
                {dest.name}
              </h2>
              <p className="mt-2 text-sm text-[#525852] line-clamp-2">{dest.description}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold tracking-[0.14em] uppercase text-[#14241B]">
              Explore Region <ArrowUpRight className="h-4 w-4 text-[#C85A28]" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function DestinationsPage() {
  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Across the Himalayas & Central Asia"
          title="Our Expedition Destinations"
          description="Select a region to explore route highlights, best riding/driving seasons, and curated expeditions."
        />
        <Suspense fallback={<div className="p-8 bg-white border border-[#DDD6C9]">Loading destinations...</div>}>
          <LiveDestinationsGrid />
        </Suspense>
      </Container>
    </div>
  );
}
