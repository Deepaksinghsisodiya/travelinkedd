import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { MessageCircle, ShieldCheck, Check, Phone } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { PageBanner } from '@/components/shared/PageBanner';
import { BookingForm } from '@/components/forms/BookingForm';
import { expeditions } from '@/data/expeditions';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { formatWhatsAppUrl } from '@/lib/utils';

export function generateStaticParams() {
  return expeditions.map((e) => ({ slug: e.slug }));
}

export const metadata: Metadata = {
  title: 'Request Expedition Booking',
  description: 'Reserve your spot on an upcoming Travelinkedd motorcycle or 4WD expedition.',
};

async function BookingBody({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ departureId?: string; date?: string }>;
}) {
  const { slug } = await params;
  const { departureId, date } = await searchParams;

  return <BookingForm defaultSlug={slug} defaultDepartureId={departureId} defaultDate={date} />;
}

async function BookingAssuranceCard() {
  const site = await getLiveSiteConfig();
  const waUrl = formatWhatsAppUrl(
    site.brand.contact.whatsappIndia,
    `Hi ${site.brand.name}, I need assistance reserving an expedition spot.`
  );

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
      <div className="bg-[#0E1C17] text-white rounded-2xl p-6 space-y-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E2A23B]">
            Reservation Assurance
          </p>
          <h2 className="font-display text-xl font-semibold mt-1">
            Book Directly With Our Desk
          </h2>
          <p className="text-xs text-white/75 mt-1.5 leading-relaxed">
            No online card surcharge. Submitting this form registers a provisional request reviewed by our New Delhi operations team.
          </p>
        </div>

        <ul className="space-y-2.5 text-xs text-white/85 pt-4 border-t border-white/15">
          <li className="flex items-start gap-2">
            <Check className="h-4 w-4 text-[#E2A23B] shrink-0 mt-0.5" />
            <span>30% deposit reserves your expedition slot</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="h-4 w-4 text-[#E2A23B] shrink-0 mt-0.5" />
            <span>100% advance via bank transfer or check prior to departure</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="h-4 w-4 text-[#E2A23B] shrink-0 mt-0.5" />
            <span>Permits, support SUV, mechanic &amp; stays coordinated end-to-end</span>
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-[#E2A23B] shrink-0 mt-0.5" />
            <span>{site.brand.legalName} • GST No. {site.brand.gstNumber}</span>
          </li>
        </ul>

        <div className="pt-2 flex flex-col gap-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] rounded-full inline-flex items-center justify-center gap-2 bg-[#D45526] hover:bg-[#B84319] text-white px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp Desk
          </a>
          <a
            href={`tel:${site.brand.contact.phone}`}
            className="w-full min-h-[42px] rounded-full inline-flex items-center justify-center gap-2 border border-white/25 hover:border-[#E2A23B] text-white px-5 py-2 text-xs font-medium transition-colors"
          >
            <Phone className="h-3.5 w-3.5 text-[#E2A23B]" />
            {site.brand.contact.phone}
          </a>
        </div>
      </div>

      <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58]">
            Trusted by Travellers
          </p>
          <p className="text-xs font-semibold text-[#121A17] mt-0.5">
            {site.brand.partnerBadge}
          </p>
        </div>
        <div className="relative h-8 w-24 shrink-0">
          <Image
            src="/images/trust/google-review.png"
            alt="Verified Google Reviews"
            fill
            sizes="96px"
            className="object-contain object-right"
          />
        </div>
      </div>
    </aside>
  );
}

export default function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ departureId?: string; date?: string }>;
}) {
  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/hero/banner-1.webp"
        imageAlt="Travelinkedd expedition booking"
        eyebrow="Expedition Reservation"
        title="Reserve Your Expedition Spot"
        description="Select a live batch or request custom dates. Our expedition desk verifies availability, permits, and shares official bank transfer details."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Expeditions', href: '/expeditions' },
          { label: 'Booking' },
        ]}
      />

      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-8">
              <Suspense
                fallback={
                  <div className="p-8 bg-white border border-[#E8E2D9] rounded-2xl text-sm text-[#525E58]">
                    Loading booking form...
                  </div>
                }
              >
                <BookingBody params={params} searchParams={searchParams} />
              </Suspense>
            </div>
            <Suspense fallback={null}>
              <BookingAssuranceCard />
            </Suspense>
          </div>
        </Container>
      </section>
    </div>
  );
}
