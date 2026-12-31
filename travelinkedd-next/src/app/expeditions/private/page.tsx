import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Compass } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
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
    <div className="bg-[#F4F0E8]">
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

      <section className="section-py bg-topo-light">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <Reveal className="lg:col-span-7">
              <div className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_32px_-16px_rgba(14,28,23,0.12)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                />
                <div className="p-5 sm:p-8">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="h-7 w-7 rounded-full bg-[#BE5224]/12 text-[#BE5224] inline-flex items-center justify-center shrink-0">
                      <Compass className="h-3.5 w-3.5" />
                    </span>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#BE5224]">
                      Tailor-Made Convoy Desk
                    </p>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17] mb-2">
                    Request a Private Expedition
                  </h2>
                  <p className="text-sm text-[#525E58] mb-6">
                    Share your ideal route, group size, and window. Our New Delhi desk replies with a custom itinerary proposal.
                  </p>
                  <EnquiryForm defaultTour="Custom Private Expedition" />
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="lg:col-span-5 space-y-5">
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BE5224]">
                  Featured Inspirations
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#121A17]">
                  Popular Routes for Private Groups
                </h3>
              </div>
              <Suspense
                fallback={
                  <div className="p-6 bg-white border border-[#E2DAD0] rounded-2xl text-sm text-[#525E58]">
                    Loading live routes...
                  </div>
                }
              >
                <LivePrivatePopularRoutes />
              </Suspense>
            </Reveal>
          </div>
        </Container>
      </section>
    </div>
  );
}
