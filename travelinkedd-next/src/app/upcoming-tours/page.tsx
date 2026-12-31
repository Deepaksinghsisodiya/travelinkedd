import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Calendar, MapPin } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { PageBanner } from '@/components/shared/PageBanner';
import { Button } from '@/components/atoms/Button';
import { getLiveUpcomingTours } from '@/lib/live-catalog';
import { isDynamicMediaUrl } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Upcoming Tours & 2027 Departures',
  description:
    'Verified 2027 departure dates for Bhutan, Sikkim Luxury Helicopter-Bike, Kyrgyzstan Winter 4x4, and Zanskar expeditions.',
};

async function UpcomingToursList() {
  const tours = await getLiveUpcomingTours();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 lg:gap-7">
      {tours.map((tour) => (
        <article
          key={tour.id}
          className="group bg-white border border-[#E8E2D9] hover:border-[#D45526]/45 rounded-2xl overflow-hidden flex flex-col shadow-[0_10px_28px_-14px_rgba(14,28,23,0.12)] hover:shadow-[0_22px_44px_-16px_rgba(14,28,23,0.2)] hover:-translate-y-1 transition-all duration-300"
        >
          <div className="relative aspect-[16/9] bg-[#0E1C17] overflow-hidden">
            <Image
              src={tour.image}
              alt={tour.title}
              fill
              unoptimized={isDynamicMediaUrl(tour.image)}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09130F]/50 via-transparent to-transparent" />
            <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
              <span className="bg-[#0E1C17]/90 text-white rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider">
                {tour.category}
              </span>
              <span className="bg-[#D45526] text-white rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider">
                {tour.availability}
              </span>
            </div>
          </div>
          <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D45526] flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{tour.country} • {tour.destination}</span>
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#121A17] leading-snug">
                {tour.title}
              </h2>
              <p className="text-sm text-[#525E58] flex items-start sm:items-center gap-2">
                <Calendar className="h-4 w-4 text-[#D45526] shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  {tour.departureDate}
                  {tour.returnDate ? ` – ${tour.returnDate}` : ''} • {tour.duration}
                </span>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-[#E8E2D9]/80">
              <Button
                href={
                  tour.departureId
                    ? `/booking/${tour.expeditionSlug}?departureId=${tour.departureId}`
                    : `/booking/${tour.expeditionSlug}`
                }
                variant="primary"
                size="sm"
                className="w-full sm:w-auto"
              >
                Enquire / Reserve Spot
              </Button>
              <Button
                href={`/expeditions/${tour.expeditionSlug}`}
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
              >
                View Itinerary
              </Button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function UpcomingToursPage() {
  return (
    <div className="bg-[#FAF8F4]">
      <PageBanner
        image="/images/expeditions/sikkim-full.jpg"
        imageAlt="Sikkim high-altitude expedition route"
        eyebrow="2027 Departure Calendar"
        title="Upcoming Expeditions"
        description="Live departure batches synchronized with Travelinkedd Operations. Limited group sizes ensure seamless hospitality and convoy safety."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Upcoming Tours' }]}
      />

      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <Suspense
            fallback={
              <div className="p-8 bg-white border border-[#E8E2D9] rounded-2xl text-sm text-[#525E58]">
                Loading live departure schedule...
              </div>
            }
          >
            <UpcomingToursList />
          </Suspense>
        </Container>
      </section>
    </div>
  );
}
