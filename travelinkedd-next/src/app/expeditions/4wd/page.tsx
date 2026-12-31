import React from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { ExpeditionExplorer } from '@/components/organisms/ExpeditionExplorer';
import { expeditions } from '@/data/expeditions';

export const metadata: Metadata = {
  title: '4WD / AWD Self-Drive Expeditions',
  description:
    'Self-drive 4x4 overland expeditions to Kyrgyzstan, Winter Spiti, Zanskar, Ladakh, Tibet, and Mongolia.',
};

export default function FourWDExpeditionsPage() {
  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Extreme & Normal Terrains"
          title="4WD / AWD Self-Drive Expeditions"
          description="Pilot Toyota 4Runners or your own 4x4 SUV across snow-bound Himalayan passes and Central Asian valleys with full convoy support."
        />
        <ExpeditionExplorer items={expeditions} initialCategory="4WD / AWD" />
      </Container>
    </div>
  );
}
