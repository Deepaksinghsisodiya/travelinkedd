import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { ExpeditionExplorer } from '@/components/organisms/ExpeditionExplorer';
import { getLiveExpeditions } from '@/lib/live-catalog';

export const metadata: Metadata = {
  title: 'All Expeditions',
  description:
    'Explore guided motorcycle, 4WD self-drive, and private luxury expeditions across Ladakh, Spiti, Zanskar, Sikkim, Bhutan, Tibet, Nepal, Mongolia, and Kyrgyzstan.',
};

async function LiveExpeditionsExplorer() {
  const items = await getLiveExpeditions();
  return <ExpeditionExplorer items={items} />;
}

export default function ExpeditionsPage() {
  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Complete Expedition Calendar"
          title="All Guided & Self-Drive Expeditions"
          description="Filter by riding or driving style, region, and terrain. Every expedition includes full route leadership, vetted stays, and mechanical backup."
        />
        <Suspense fallback={<div className="p-8 bg-white border border-[#DDD6C9]">Loading live expeditions...</div>}>
          <LiveExpeditionsExplorer />
        </Suspense>
      </Container>
    </div>
  );
}
