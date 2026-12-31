import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Bike, ShieldCheck, Users, Wrench } from 'lucide-react';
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
        <Container className="py-4 sm:py-5 grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-0 lg:divide-x lg:divide-[#E2DAD0]">
          {[
            { icon: Bike, title: 'Royal Enfield Fleet', note: 'Ride your own or rent expedition-ready bikes' },
            { icon: Wrench, title: 'Chase Vehicle Support', note: 'Luggage transfer & dedicated mechanic' },
            { icon: ShieldCheck, title: 'Emergency Oxygen', note: 'High-altitude safety briefings daily' },
            { icon: Users, title: 'Small Intimate Convoys', note: 'Carefully paced scenic riding stages' },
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
            <LiveMotorcycleExplorer />
          </Suspense>
        </Container>
      </section>
    </div>
  );
}
