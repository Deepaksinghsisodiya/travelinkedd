import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { PageBanner } from '@/components/shared/PageBanner';
import { FaqAccordion } from '@/components/shared/FaqAccordion';
import { Button } from '@/components/atoms/Button';
import { getLiveFaqs } from '@/lib/live-catalog';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers on Travelinkedd expedition bookings, advance payments, motorcycle & 4WD rentals, meals, and sustainable travel.',
};

async function LiveFaqsList() {
  const faqs = await getLiveFaqs();
  return <FaqAccordion faqs={faqs} />;
}

export default function FAQsPage() {
  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/expeditions/khardungla.jpg"
        imageAlt="Khardung La high mountain pass"
        eyebrow="Expedition Guide"
        title="Frequently Asked Questions"
        description="Clear answers on booking deposits, permits, motorcycle and 4WD rentals, stays, meals, and convoy safety."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'FAQs' }]}
      />

      <section className="section-py bg-topo-light">
        <Container className="max-w-4xl space-y-8 sm:space-y-10">
          <Suspense
            fallback={
              <div className="p-8 bg-white border border-[#E2DAD0] rounded-2xl text-sm text-[#525E58]">
                Loading FAQs...
              </div>
            }
          >
            <LiveFaqsList />
          </Suspense>

          <Reveal>
            <div className="relative bg-[#0C1512] bg-topo-dark text-white rounded-2xl border border-[#D6A24C]/25 overflow-hidden shadow-[0_18px_42px_-20px_rgba(12,21,18,0.44)]">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
              />
              <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
                    Direct Expedition Desk
                  </p>
                  <h3 className="font-display text-2xl font-semibold mt-1">Still have a question?</h3>
                  <p className="text-sm text-white/75 mt-1">
                    Our New Delhi expedition desk is happy to help with custom routes, permits, and dates.
                  </p>
                </div>
                <Button href="/contact" variant="primary" className="w-full sm:w-auto shrink-0">
                  Contact Desk
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
