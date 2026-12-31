import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Compass, FileCheck2, Radio, Users } from 'lucide-react';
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
        <Container className="py-4 sm:py-5 grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-0 lg:divide-x lg:divide-[#E2DAD0]">
          {[
            { icon: Compass, title: 'Self-Drive or Fleet', note: 'Own 4×4 SUV or international rentals' },
            { icon: Radio, title: 'Radio-Linked Convoy', note: 'Lead & sweep vehicles on every stage' },
            { icon: FileCheck2, title: 'Border & Permit Desk', note: 'Cross-border clearances coordinated' },
            { icon: Users, title: 'Family & Group Friendly', note: 'Warm stays & curated local dining' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="group lg:px-5 lg:first:pl-0 lg:last:pr-0 flex items-start gap-3 min-w-0">
                <span className="h-9 w-9 rounded-full bg-[#F4F0E8] border border-[#E2DAD0] text-[#BE5224] group-hover:bg-[#BE5224] group-hover:text-white group-hover:border-[#BE5224] flex items-center justify-center shrink-0 transition-colors duration-300 mt-0.5">
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#121A17] break-words leading-snug">{item.title}</p>
                  <p className="text-[11px] text-[#525E58] break-words leading-snug mt-0.5">{item.note}</p>
                </div>
              </div>
            );
          })}
        </Container>
      </div>

      <section className="section-py bg-topo-light">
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
