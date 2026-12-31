import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { PageBanner } from '@/components/shared/PageBanner';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { getLiveExpeditions } from '@/lib/live-catalog';
import { ExpeditionCard } from '@/components/molecules/ExpeditionCard';

export const metadata: Metadata = {
  title: 'Private & Curated Expeditions',
  description:
    'Tailor-made private, corporate, family, and women’s exclusive motorcycle and 4WD expeditions curated around your travel dates.',
};

async function LivePrivatePopularRoutes() {
  const items = await getLiveExpeditions();
  const privateOptions = items.slice(0, 3);
  return (
    <div className="space-y-5">
      {privateOptions.map((exp) => (
        <ExpeditionCard key={exp.id} expedition={exp} />
      ))}
    </div>
  );
}

export default function PrivateExpeditionsPage() {
  return (
    <div className="bg-[#FAF8F4]">
      <PageBanner
        image="/images/expeditions/spiti-drone.jpg"
        imageAlt="Spiti Valley private expedition landscape"
        eyebrow="Corporate, Personal & Women’s Exclusive"
        title="Private & Tailor-Made Expeditions"
        description="You choose your travel dates and we curate every permit, luxury stay, vehicle, and support crew around your group."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Expeditions', href: '/expeditions' },
          { label: 'Private & Curated' },
        ]}
      />

      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-8 shadow-[0_8px_24px_-14px_rgba(14,28,23,0.08)]">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17] mb-2">
                Request a Private Expedition
              </h2>
              <p className="text-sm text-[#525E58] mb-6">
                Share your ideal route, group size, and window. Our New Delhi desk replies with a custom itinerary proposal.
              </p>
              <EnquiryForm defaultTour="Custom Private Expedition" />
            </div>
            <div className="lg:col-span-5 space-y-5">
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#121A17]">
                Popular Routes for Private Groups
              </h3>
              <Suspense
                fallback={
                  <div className="p-6 bg-white border border-[#E8E2D9] rounded-2xl text-sm text-[#525E58]">
                    Loading live routes...
                  </div>
                }
              >
                <LivePrivatePopularRoutes />
              </Suspense>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
