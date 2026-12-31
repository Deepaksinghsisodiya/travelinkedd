import React from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { expeditions } from '@/data/expeditions';
import { ExpeditionCard } from '@/components/molecules/ExpeditionCard';

export const metadata: Metadata = {
  title: 'Private & Curated Expeditions',
  description:
    'Tailor-made private, corporate, family, and women’s exclusive motorcycle and 4WD expeditions curated around your travel dates.',
};

export default function PrivateExpeditionsPage() {
  const privateOptions = expeditions.slice(0, 3);
  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-16">
        <SectionHeading
          eyebrow="Corporate, Personal & Women’s Exclusive"
          title="Private & Tailor-Made Expeditions"
          description="You choose your travel dates and we curate every permit, luxury stay, vehicle, and support crew around your group."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 bg-white border border-[#DDD6C9] p-8">
            <h2 className="font-display text-2xl font-medium mb-6">Request a Private Expedition</h2>
            <EnquiryForm defaultTour="Custom Private Expedition" />
          </div>
          <div className="lg:col-span-5 space-y-6">
            <h3 className="font-display text-xl font-medium">Popular Routes for Private Groups</h3>
            <div className="space-y-6">
              {privateOptions.map((exp) => (
                <ExpeditionCard key={exp.id} expedition={exp} />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
