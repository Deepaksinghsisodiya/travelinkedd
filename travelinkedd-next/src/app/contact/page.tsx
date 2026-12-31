import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { ArrowUpRight, Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { PageBanner } from '@/components/shared/PageBanner';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { formatWhatsAppUrl, isDynamicMediaUrl } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Contact Travelinkedd Expeditions in New Delhi or connect with our international representatives in UK, Netherlands, USA, New Zealand, Australia, and Nepal.',
};

async function LiveContactContent() {
  const site = await getLiveSiteConfig();
  const brand = site.brand;
  const waIndia = formatWhatsAppUrl(
    brand.contact.whatsappIndia,
    `Hi ${brand.name}, I have a query regarding your expeditions.`
  );

  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/hero/banner-3.webp"
        imageAlt="Travelinkedd expedition convoy"
        eyebrow="Get in Touch"
        title="Let Us Plan Your Travel Experience"
        description="Reach out for upcoming 2027 batch availability, custom private itineraries, corporate offsites, or motorcycle and 4×4 rental queries."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Contact Us' }]}
      />

      {/* 3-Column Quick Direct Desk Strip */}
      <div className="bg-[#FAF7F1] border-b border-[#E2DAD0]">
        <Container className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <a
            href={`tel:${brand.contact.phone}`}
            className="bg-white border border-[#E2DAD0] hover:border-[#BE5224]/50 hover:-translate-y-0.5 rounded-2xl p-4 shadow-[0_8px_22px_-16px_rgba(12,21,18,0.14)] transition-all flex items-center justify-between gap-3 group min-w-0"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="h-10 w-10 rounded-full bg-[#F4F0E8] border border-[#E2DAD0] flex items-center justify-center text-[#BE5224] shrink-0 group-hover:bg-[#BE5224] group-hover:text-white transition-colors">
                <Phone className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58]">
                  New Delhi Desk
                </p>
                <p className="text-sm font-semibold text-[#121A17] group-hover:text-[#BE5224] break-words leading-snug">
                  {brand.contact.phone}
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[#525E58] group-hover:text-[#BE5224] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
          </a>

          <a
            href={waIndia}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white border border-[#E2DAD0] hover:border-[#1B7A43]/50 hover:-translate-y-0.5 rounded-2xl p-4 shadow-[0_8px_22px_-16px_rgba(12,21,18,0.14)] transition-all flex items-center justify-between gap-3 group min-w-0"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="h-10 w-10 rounded-full bg-[#1B7A43]/10 border border-[#1B7A43]/25 flex items-center justify-center text-[#156336] shrink-0 group-hover:bg-[#1B7A43] group-hover:text-white transition-colors">
                <MessageCircle className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58]">
                  WhatsApp Support
                </p>
                <p className="text-sm font-semibold text-[#121A17] group-hover:text-[#156336] break-words leading-snug">
                  Chat Directly on WhatsApp
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[#525E58] group-hover:text-[#156336] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
          </a>

          <a
            href={`mailto:${brand.contact.email}`}
            className="bg-white border border-[#E2DAD0] hover:border-[#BE5224]/50 hover:-translate-y-0.5 rounded-2xl p-4 shadow-[0_8px_22px_-16px_rgba(12,21,18,0.14)] transition-all flex items-center justify-between gap-3 group min-w-0"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="h-10 w-10 rounded-full bg-[#F4F0E8] border border-[#E2DAD0] flex items-center justify-center text-[#BE5224] shrink-0 group-hover:bg-[#BE5224] group-hover:text-white transition-colors">
                <Mail className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58]">
                  Email Desk
                </p>
                <p className="text-sm font-semibold text-[#121A17] group-hover:text-[#BE5224] break-all leading-snug">
                  {brand.contact.email}
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[#525E58] group-hover:text-[#BE5224] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
          </a>
        </Container>
      </div>

      <section className="section-py bg-topo-light">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <Reveal className="lg:col-span-7">
              <div className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_32px_-16px_rgba(14,28,23,0.12)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                />
                <div className="p-5 sm:p-8">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17] mb-2">
                    Send an Enquiry
                  </h2>
                  <p className="text-sm text-[#525E58] mb-6">
                    Tell us your preferred expedition, dates, and group size. Our team responds directly with itinerary details.
                  </p>
                  <EnquiryForm />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-5">
              <aside className="space-y-6">
                <div className="bg-[#0C1512] bg-topo-dark border border-white/10 text-white rounded-2xl overflow-hidden shadow-[0_18px_40px_-20px_rgba(12,21,18,0.42)]">
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                  />
                  <div className="p-6 sm:p-7 space-y-5">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#D6A24C]">
                        Registered Office
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-white mt-1">
                        {brand.founder.name} ({brand.founder.alias})
                      </h3>
                      <p className="text-xs text-white/65 mt-0.5">
                        {brand.legalName} • GST No. {brand.gstNumber}
                      </p>
                    </div>

                    <div className="space-y-3 text-sm text-white/85">
                      <p className="flex items-center gap-3">
                        <Phone className="h-4 w-4 text-[#D6A24C] shrink-0" />
                        <a href={`tel:${brand.contact.phone}`} className="hover:text-white transition-colors">
                          {brand.contact.phone}
                        </a>
                      </p>
                      <p className="flex items-start gap-3">
                        <Mail className="h-4 w-4 text-[#D6A24C] shrink-0 mt-1" />
                        <span className="flex flex-wrap gap-x-2 gap-y-0.5 min-w-0">
                          <a href={`mailto:${brand.contact.email}`} className="hover:text-white transition-colors break-all">
                            {brand.contact.email}
                          </a>
                          {brand.contact.supportEmail && brand.contact.supportEmail !== brand.contact.email && (
                            <>
                              <span className="text-white/40" aria-hidden="true">/</span>
                              <a href={`mailto:${brand.contact.supportEmail}`} className="hover:text-white transition-colors break-all">
                                {brand.contact.supportEmail}
                              </a>
                            </>
                          )}
                        </span>
                      </p>
                      <p className="flex items-start gap-3">
                        <MapPin className="h-4 w-4 text-[#D6A24C] shrink-0 mt-1" />
                        <span className="break-words">{brand.contact.address}</span>
                      </p>
                    </div>

                    <a
                      href={waIndia}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[44px] rounded-full inline-flex items-center justify-center gap-2 bg-[#BE5224] hover:bg-[#9E421B] text-white px-5 py-3 text-xs font-semibold tracking-[0.14em] uppercase transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Chat on WhatsApp
                    </a>
                  </div>
                </div>

                <div className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_10px_28px_-16px_rgba(14,28,23,0.12)]">
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                  />
                  <div className="p-5 sm:p-6 space-y-4">
                    <h3 className="font-display text-lg font-semibold text-[#121A17]">
                      International Representatives
                    </h3>
                    <div className="divide-y divide-[#E2DAD0] text-sm">
                      {site.associates.slice(1).map((a) => (
                        <div
                          key={a.id}
                          className="py-3 px-2.5 -mx-2.5 rounded-xl hover:bg-[#FAF7F1] transition-colors flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative w-10 h-10 rounded-full shrink-0 overflow-hidden bg-[#0C1512] border border-[#E2DAD0]">
                              {a.image ? (
                                <Image
                                  src={a.image}
                                  alt={a.name}
                                  fill
                                  unoptimized={isDynamicMediaUrl(a.image)}
                                  sizes="40px"
                                  className="object-cover object-top"
                                />
                              ) : (
                                <span className="flex h-full w-full items-center justify-center text-[11px] font-semibold text-white">
                                  {a.name.slice(0, 2).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#121A17] break-words leading-snug">{a.name}</p>
                              <p className="text-xs text-[#525E58]">
                                {[a.city, a.country].filter(Boolean).join(', ')}
                              </p>
                            </div>
                          </div>
                          <a
                            href={`tel:${a.phone.replace(/[^+\d]/g, '')}`}
                            className="bg-[#BE5224]/10 text-[#BE5224] hover:bg-[#BE5224] hover:text-white rounded-full px-3 py-1.5 text-xs font-semibold transition-colors shrink-0"
                          >
                            {a.phone}
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </aside>
            </Reveal>
          </div>
        </Container>
      </section>
    </div>
  );
}

export default function ContactPage() {
  getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <PageBanner
          image="/images/hero/banner-3.webp"
          imageAlt="Contact Travelinkedd"
          eyebrow="Get in Touch"
          title="Let Us Plan Your Travel Experience"
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Contact Us' }]}
        />
      }
    >
      <LiveContactContent />
    </Suspense>
  );
}
