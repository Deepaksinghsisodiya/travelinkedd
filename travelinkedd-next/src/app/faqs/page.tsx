import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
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

      <section className="py-8 sm:py-12 lg:py-14">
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

          <div className="bg-[#0C1512] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div>
              <h3 className="font-display text-2xl font-semibold">Still have a question?</h3>
              <p className="text-sm text-white/75 mt-1">
                Our New Delhi expedition desk is happy to help with custom routes, permits, and dates.
              </p>
            </div>
            <Button href="/contact" variant="primary" className="w-full sm:w-auto shrink-0">
              Contact Desk
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
}
