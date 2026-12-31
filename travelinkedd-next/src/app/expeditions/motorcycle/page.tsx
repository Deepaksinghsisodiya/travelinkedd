import React from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { ExpeditionExplorer } from '@/components/organisms/ExpeditionExplorer';
import { expeditions } from '@/data/expeditions';

export const metadata: Metadata = {
  title: 'Motorcycle Expeditions',
  description:
    'Authorised Royal Enfield tour partner motorcycle expeditions across Ladakh, Tibet, Bhutan, Sikkim, Upper Mustang, Manang, and North Thailand.',
};

export default function MotorcycleExpeditionsPage() {
  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Authorised Tour Partner of Royal Enfield"
          title="Motorcycle Expeditions"
          description="Guided high-altitude and trans-border motorcycle journeys backed by chase vehicles, mechanics, spare parts, and luxury stays."
        />
        <ExpeditionExplorer items={expeditions} initialCategory="Motorcycle" />
      </Container>
    </div>
  );
}
