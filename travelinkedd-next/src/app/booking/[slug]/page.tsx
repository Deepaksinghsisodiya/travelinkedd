import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { MessageCircle, ShieldCheck, Check, Phone } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { PageBanner } from '@/components/shared/PageBanner';
import { BookingForm } from '@/components/forms/BookingForm';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { expeditions } from '@/data/expeditions';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { formatWhatsAppUrl, isDynamicMediaUrl } from '@/lib/utils';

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
  const [{ slug }, { departureId, date }, site] = await Promise.all([
    params,
    searchParams,
    getLiveSiteConfig(),
  ]);

  if (!site.payments.allowOnlineBooking) {
    return (
      <div className="bg-white border border-[#E2DAD0] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="p-4 rounded-xl bg-[#EAE3D6]/70 border border-[#E2DAD0] text-sm text-[#121A17]">
          <p className="font-semibold">Direct Expedition Desk Booking Mode</p>
          <p className="text-xs text-[#525E58] mt-1">
            Online reservation requests are currently handled via direct enquiry. Share your preferred dates below and our desk will respond with confirmed availability.
          </p>
        </div>
        <EnquiryForm />
      </div>
    );
  }

  return (
    <BookingForm
      defaultSlug={slug}
      defaultDepartureId={departureId}
      defaultDate={date}
      enableWhatsAppHandoff={site.payments.enableWhatsAppBookingHandoff}
      seatHoldMinutes={site.payments.seatHoldMinutes}
    />
  );
}

async function BookingAssuranceCard() {
  const site = await getLiveSiteConfig();
  const waUrl = formatWhatsAppUrl(
    site.brand.contact.whatsappIndia,
    `Hi ${site.brand.name}, I need assistance reserving an expedition spot.`
  );

  return (
    <Reveal className="lg:col-span-4 lg:sticky lg:top-28">
      <aside className="space-y-5">
        <div className="relative bg-[#0C1512] bg-topo-dark border border-white/10 text-white rounded-2xl overflow-hidden shadow-[0_18px_42px_-20px_rgba(12,21,18,0.44)]">
          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
          />
          <div className="p-6 space-y-5">
            <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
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
            <Check className="h-4 w-4 text-[#D6A24C] shrink-0 mt-0.5" />
            <span>{site.payments.depositPercentage}% deposit reserves your expedition slot</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="h-4 w-4 text-[#D6A24C] shrink-0 mt-0.5" />
            <span>
              Accepted modes:{' '}
              {[
                site.payments.bankTransfer.enabled ? 'Bank Transfer (NEFT/RTGS/IMPS)' : null,
                site.payments.cheque.enabled ? 'Cheque / DD' : null,
                site.payments.upi.enabled ? 'UPI / QR' : null,
                site.payments.razorpay.enabled ? 'Razorpay' : null,
                site.payments.stripe.enabled ? 'Stripe Cards' : null,
              ]
                .filter(Boolean)
                .join(' • ') || 'Confirmed by Desk'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="h-4 w-4 text-[#D6A24C] shrink-0 mt-0.5" />
            <span>Permits, support SUV, mechanic &amp; stays coordinated end-to-end</span>
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-[#D6A24C] shrink-0 mt-0.5" />
            <span>{site.brand.legalName} • GST No. {site.brand.gstNumber}</span>
          </li>
        </ul>

        {(site.payments.bankTransfer.enabled && site.payments.bankTransfer.accountNumber) ||
        (site.payments.upi.enabled && (site.payments.upi.upiId || site.payments.upi.qrImageUrl)) ? (
          <div className="pt-4 border-t border-white/15 space-y-3 text-xs text-white/80">
            {site.payments.bankTransfer.enabled && site.payments.bankTransfer.accountNumber && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-0.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D6A24C]">
                  Official Bank Details
                </p>
                <p className="font-medium text-white">{site.payments.bankTransfer.accountName}</p>
                {site.payments.bankTransfer.bankName && <p>{site.payments.bankTransfer.bankName}</p>}
                <p className="font-mono">A/C: {site.payments.bankTransfer.accountNumber}</p>
                {site.payments.bankTransfer.ifsc && (
                  <p className="font-mono">IFSC/SWIFT: {site.payments.bankTransfer.ifsc}</p>
                )}
              </div>
            )}
            {site.payments.upi.enabled && (site.payments.upi.upiId || site.payments.upi.qrImageUrl) && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3">
                {site.payments.upi.qrImageUrl && (
                  <div className="relative h-16 w-16 rounded-lg overflow-hidden bg-white shrink-0 p-1">
                    <Image
                      src={site.payments.upi.qrImageUrl}
                      alt="UPI Payment QR"
                      fill
                      unoptimized={isDynamicMediaUrl(site.payments.upi.qrImageUrl)}
                      sizes="64px"
                      className="object-contain"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D6A24C]">
                    UPI Payment
                  </p>
                  {site.payments.upi.upiId && (
                    <p className="font-mono text-white break-all">{site.payments.upi.upiId}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : null}

        <div className="pt-2 flex flex-col gap-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] rounded-full inline-flex items-center justify-center gap-2 bg-[#BE5224] hover:bg-[#9E421B] text-white px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp Desk
          </a>
          <a
            href={`tel:${site.brand.contact.phone}`}
            className="w-full min-h-[42px] rounded-full inline-flex items-center justify-center gap-2 border border-white/25 hover:border-[#D6A24C] text-white px-5 py-2 text-xs font-medium transition-colors"
          >
            <Phone className="h-3.5 w-3.5 text-[#D6A24C]" />
            {site.brand.contact.phone}
          </a>
        </div>
        </div>
      </div>

      <div className="bg-white border border-[#E2DAD0] rounded-2xl p-5 flex items-center justify-between gap-4 shadow-[0_10px_26px_-16px_rgba(14,28,23,0.12)]">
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
    </Reveal>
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

      <section className="section-py bg-topo-light">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <Reveal className="lg:col-span-8">
              <Suspense
                fallback={
                  <div className="p-8 bg-white border border-[#E2DAD0] rounded-2xl text-sm text-[#525E58]">
                    Loading booking form...
                  </div>
                }
              >
                <BookingBody params={params} searchParams={searchParams} />
              </Suspense>
            </Reveal>
            <Suspense fallback={null}>
              <BookingAssuranceCard />
            </Suspense>
          </div>
        </Container>
      </section>
    </div>
  );
}
