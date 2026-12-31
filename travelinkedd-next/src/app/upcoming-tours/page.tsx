import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Calendar, MapPin } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { Button } from '@/components/atoms/Button';
import { getLiveUpcomingTours } from '@/lib/live-catalog';

export const metadata: Metadata = {
  title: 'Upcoming Tours & 2027 Departures',
  description:
    'Verified 2027 departure dates for Bhutan, Sikkim Luxury Helicopter-Bike, Kyrgyzstan Winter 4x4, and Zanskar expeditions.',
};

async function UpcomingToursList() {
  const tours = await getLiveUpcomingTours();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {tours.map((tour) => (
        <article
          key={tour.id}
          className="bg-white border border-[#DDD6C9] overflow-hidden flex flex-col"
        >
          <div className="relative aspect-[16/9] bg-[#14241B]">
            <Image
              src={tour.image}
              alt={tour.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="bg-[#14241B] text-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wider">
                {tour.category}
              </span>
              <span className="bg-[#C85A28] text-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wider">
                {tour.availability}
              </span>
            </div>
          </div>
          <div className="p-7 flex-1 flex flex-col justify-between gap-6">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C85A28] flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> {tour.country} • {tour.destination}
              </p>
              <h2 className="font-display text-2xl font-medium text-[#141714]">{tour.title}</h2>
              <p className="text-sm text-[#525852] flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#C85A28]" />
                {tour.departureDate}
                {tour.returnDate ? ` – ${tour.returnDate}` : ''} • {tour.duration}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                href={
                  tour.departureId
                    ? `/booking/${tour.expeditionSlug}?departureId=${tour.departureId}`
                    : `/booking/${tour.expeditionSlug}`
                }
                variant="primary"
                size="sm"
              >
                Enquire / Reserve Spot
              </Button>
              <Button href={`/expeditions/${tour.expeditionSlug}`} variant="outline" size="sm">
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
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="2027 Departure Calendar"
          title="Upcoming Expeditions"
          description="Live departure batches synchronized with Travelinkedd Operations. Limited seats ensure intimate convoys and seamless hospitality."
        />
        <Suspense fallback={<div className="p-8 bg-white border border-[#DDD6C9]">Loading live departure schedule...</div>}>
          <UpcomingToursList />
        </Suspense>
      </Container>
    </div>
  );
}
