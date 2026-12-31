import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { BookingForm } from '@/components/forms/BookingForm';
import { expeditions } from '@/data/expeditions';

export function generateStaticParams() {
  return expeditions.map((e) => ({ slug: e.slug }));
}

export const metadata: Metadata = {
  title: 'Request Expedition Booking',
  description: 'Reserve your spot on an upcoming Travelinkedd motorcycle or 4WD expedition.',
};

async function BookingBody({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ departureId?: string }>;
}) {
  const { slug } = await params;
  const { departureId } = await searchParams;

  return <BookingForm defaultSlug={slug} defaultDepartureId={departureId} />;
}

export default function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ departureId?: string }>;
}) {
  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="max-w-4xl space-y-10">
        <SectionHeading
          eyebrow="Expedition Reservation"
          title="Reserve Your Expedition Spot"
          description="Select a live batch or request custom dates. Our expedition desk verifies availability, permits, and shares official bank transfer details."
        />
        <Suspense fallback={<div className="p-8 bg-white border border-[#DDD6C9]">Loading booking form...</div>}>
          <BookingBody params={params} searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
