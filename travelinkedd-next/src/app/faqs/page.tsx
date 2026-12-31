import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { Button } from '@/components/atoms/Button';
import { getLiveFaqs } from '@/lib/live-catalog';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers on Travelinkedd expedition bookings, advance payments, motorcycle & 4WD rentals, meals, and sustainable travel.',
};

async function LiveFaqsList() {
  const faqs = await getLiveFaqs();
  return (
    <div className="space-y-4">
      {faqs.map((faq) => (
        <div key={faq.id} className="bg-white border border-[#DDD6C9] p-6 sm:p-7 space-y-2.5">
          <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C85A28]">
            {faq.category}
          </span>
          <h2 className="font-display text-lg sm:text-xl font-medium text-[#141714]">
            {faq.question}
          </h2>
          <p className="text-sm text-[#525852] leading-relaxed">{faq.answer}</p>
        </div>
      ))}
    </div>
  );
}

export default function FAQsPage() {
  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="max-w-4xl space-y-12">
        <SectionHeading
          eyebrow="Expedition Guide"
          title="Frequently Asked Questions"
          description="Everything you need to know about joining a Travelinkedd motorcycle or 4WD expedition."
        />

        <Suspense fallback={<div className="p-8 bg-white border border-[#DDD6C9]">Loading FAQs...</div>}>
          <LiveFaqsList />
        </Suspense>

        <div className="bg-[#14241B] text-[#F8F6F1] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl font-medium">Still have a question?</h3>
            <p className="text-sm text-[#F8F6F1]/75 mt-1">
              Our expedition desk is happy to help with custom routes, permits, and dates.
            </p>
          </div>
          <Button href="/contact" variant="primary">
            Contact Us
          </Button>
        </div>
      </Container>
    </div>
  );
}
