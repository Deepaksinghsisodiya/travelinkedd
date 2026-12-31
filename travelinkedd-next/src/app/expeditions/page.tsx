import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { PageBanner } from '@/components/shared/PageBanner';
import { ExpeditionExplorer } from '@/components/organisms/ExpeditionExplorer';
import { getLiveCategories, getLiveExpeditions } from '@/lib/live-catalog';

export const metadata: Metadata = {
  title: 'All Expeditions',
  description:
    'Explore guided motorcycle, 4WD self-drive, and private luxury expeditions across Ladakh, Spiti, Zanskar, Sikkim, Bhutan, Tibet, Nepal, Mongolia, and Kyrgyzstan.',
};

const ASSURANCE_ITEMS = [
  { title: 'Lead & Sweep Convoy', note: 'Experienced expedition directors' },
  { title: 'Backup SUV & Mechanic', note: 'Spares, luggage & recovery gear' },
  { title: 'Vetted Boutique Stays', note: 'Comfort after demanding passes' },
  { title: 'Safety & Permits Handled', note: 'Oxygen, first aid & clearances' },
];

async function LiveExpeditionsExplorer() {
  const [items, categories] = await Promise.all([getLiveExpeditions(), getLiveCategories()]);
  return <ExpeditionExplorer items={items} availableCategories={categories} />;
}

export default function ExpeditionsPage() {
  return (
    <div className="bg-[#FAF8F4]">
      <PageBanner
        image="/images/hero/ladakh-hero.jpg"
        imageAlt="Travelinkedd Expeditions"
        eyebrow="Complete Expedition Calendar"
        title="All Guided & Self-Drive Expeditions"
        description="Filter by riding or driving style, region, and terrain. Every expedition includes full route leadership, vetted stays, and mechanical backup."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Expeditions' }]}
      />

      <div className="bg-white border-b border-[#E8E2D9]">
        <Container className="py-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {ASSURANCE_ITEMS.map((item) => (
            <div key={item.title}>
              <p className="text-xs font-semibold text-[#121A17]">{item.title}</p>
              <p className="text-[11px] text-[#525E58]">{item.note}</p>
            </div>
          ))}
        </Container>
      </div>

      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <Suspense
            fallback={
              <div className="p-8 bg-white border border-[#E8E2D9] rounded-2xl text-sm text-[#525E58]">
                Loading live expeditions...
              </div>
            }
          >
            <LiveExpeditionsExplorer />
          </Suspense>
        </Container>
      </section>
    </div>
  );
}
