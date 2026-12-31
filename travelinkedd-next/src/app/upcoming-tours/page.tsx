import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { PageBanner } from '@/components/shared/PageBanner';
import { UpcomingScheduleView } from '@/components/shared/UpcomingScheduleView';
import { getLiveUpcomingTours } from '@/lib/live-catalog';

export const metadata: Metadata = {
  title: 'Upcoming Tours & 2027 Departures',
  description:
    'Verified 2027 departure dates for Bhutan, Sikkim Luxury Helicopter-Bike, Kyrgyzstan Winter 4x4, and Zanskar expeditions.',
};

async function UpcomingToursList() {
  const tours = await getLiveUpcomingTours();
  return <UpcomingScheduleView tours={tours} />;
}

export default function UpcomingToursPage() {
  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/expeditions/sikkim-full.jpg"
        imageAlt="Sikkim high-altitude expedition route"
        eyebrow="2027 Departure Calendar"
        title="Upcoming Expeditions"
        description="Live departure batches synchronized with Travelinkedd Operations. Limited group sizes ensure seamless hospitality and convoy safety."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Upcoming Tours' }]}
      />

      <section className="section-py bg-topo-light">
        <Container>
          <Suspense
            fallback={
              <div className="p-8 bg-white border border-[#E2DAD0] rounded-lg text-sm text-[#525E58]">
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
