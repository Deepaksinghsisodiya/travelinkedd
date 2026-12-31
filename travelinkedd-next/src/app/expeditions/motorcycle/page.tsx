import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { PageBanner } from '@/components/shared/PageBanner';
import { ExpeditionExplorer } from '@/components/organisms/ExpeditionExplorer';
import { getLiveCategories, getLiveExpeditions } from '@/lib/live-catalog';

export const metadata: Metadata = {
  title: 'Motorcycle Expeditions',
  description:
    'Authorised Royal Enfield tour partner motorcycle expeditions across Ladakh, Tibet, Bhutan, Sikkim, Upper Mustang, Manang, and North Thailand.',
};

async function LiveMotorcycleExplorer() {
  const [items, categories] = await Promise.all([getLiveExpeditions(), getLiveCategories()]);
  return <ExpeditionExplorer items={items} initialCategory="Motorcycle" availableCategories={categories} />;
}

export default function MotorcycleExpeditionsPage() {
  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/expeditions/bhutan.jpg"
        imageAlt="Motorcycle expedition through Bhutan mountain passes"
        eyebrow="Authorised Tour Partner of Royal Enfield"
        title="Motorcycle Expeditions"
        description="Guided high-altitude and trans-border motorcycle journeys backed by chase vehicles, mechanics, spare parts, and curated luxury stays."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Expeditions', href: '/expeditions' },
          { label: 'Motorcycle' },
        ]}
      />

      <div className="bg-white border-b border-[#E2DAD0]">
        <Container className="py-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <div>
            <p className="text-xs font-semibold text-[#121A17]">Royal Enfield Fleet</p>
            <p className="text-[11px] text-[#525E58]">Ride your own or rent expedition-ready bikes</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#121A17]">Chase Vehicle Support</p>
            <p className="text-[11px] text-[#525E58]">Luggage transfer &amp; dedicated mechanic</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#121A17]">Emergency Oxygen</p>
            <p className="text-[11px] text-[#525E58]">High-altitude safety briefings daily</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#121A17]">Small Intimate Convoys</p>
            <p className="text-[11px] text-[#525E58]">Carefully paced scenic riding stages</p>
          </div>
        </Container>
      </div>

      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <Suspense
            fallback={
              <div className="p-8 bg-white border border-[#E2DAD0] rounded-2xl text-sm text-[#525E58]">
                Loading live expeditions...
              </div>
            }
          >
            <LiveMotorcycleExplorer />
          </Suspense>
        </Container>
      </section>
    </div>
  );
}
