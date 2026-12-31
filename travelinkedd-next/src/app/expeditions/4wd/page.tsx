import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { PageBanner } from '@/components/shared/PageBanner';
import { ExpeditionExplorer } from '@/components/organisms/ExpeditionExplorer';
import { getLiveCategories, getLiveExpeditions } from '@/lib/live-catalog';

export const metadata: Metadata = {
  title: '4WD / AWD Self-Drive Expeditions',
  description:
    'Self-drive 4x4 overland expeditions to Kyrgyzstan, Winter Spiti, Zanskar, Ladakh, Tibet, and Mongolia.',
};

async function LiveFourWDExplorer() {
  const [items, categories] = await Promise.all([getLiveExpeditions(), getLiveCategories()]);
  return <ExpeditionExplorer items={items} initialCategory="4WD / AWD" availableCategories={categories} />;
}

export default function FourWDExpeditionsPage() {
  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/expeditions/kyrgyzstan.jpg"
        imageAlt="4WD self-drive expedition across Kyrgyzstan alpine valleys"
        eyebrow="Extreme & Normal Terrains"
        title="4WD / AWD Self-Drive Expeditions"
        description="Pilot Toyota 4Runners or your own 4×4 SUV across snow-bound Himalayan passes and Central Asian valleys with full convoy support."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Expeditions', href: '/expeditions' },
          { label: '4WD / AWD' },
        ]}
      />

      <div className="bg-white border-b border-[#E2DAD0]">
        <Container className="py-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <div>
            <p className="text-xs font-semibold text-[#121A17]">Self-Drive or Fleet</p>
            <p className="text-[11px] text-[#525E58]">Own 4×4 SUV or international rentals</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#121A17]">Radio-Linked Convoy</p>
            <p className="text-[11px] text-[#525E58]">Lead &amp; sweep vehicles on every stage</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#121A17]">Border &amp; Permit Desk</p>
            <p className="text-[11px] text-[#525E58]">Cross-border clearances coordinated</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#121A17]">Family &amp; Group Friendly</p>
            <p className="text-[11px] text-[#525E58]">Warm stays &amp; curated local dining</p>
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
            <LiveFourWDExplorer />
          </Suspense>
        </Container>
      </section>
    </div>
  );
}
