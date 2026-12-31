import React from 'react';
import Link from 'next/link';
import { Phone, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { PageBanner } from '@/components/shared/PageBanner';
import { cn } from '@/lib/utils';

interface LegalPageLayoutProps {
  title: string;
  subtitle?: string;
  activePath: '/terms-and-conditions' | '/privacy-policy' | '/disclaimer';
  legalName: string;
  gstNumber: string;
  phone: string;
  email: string;
  children: React.ReactNode;
}

const LEGAL_LINKS = [
  { href: '/terms-and-conditions', label: 'Terms & Conditions' },
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/disclaimer', label: 'Disclaimer' },
  { href: '/faqs', label: 'Expedition FAQs' },
  { href: '/contact', label: 'Contact Support Desk' },
];

export function LegalPageLayout({
  title,
  subtitle = 'Policies & Legal Information',
  activePath,
  legalName,
  gstNumber,
  phone,
  email,
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/hero/banner-4.webp"
        imageAlt={title}
        eyebrow={subtitle}
        title={title}
        description={`Official policy terms issued by ${legalName}.`}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Legal' },
          { label: title },
        ]}
      />

      <section className="section-py bg-topo-light">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <Reveal className="lg:col-span-8">
              <article className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_32px_-16px_rgba(14,28,23,0.12)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                />
                <div className="p-5 sm:p-8 space-y-5">
                  <div className="bg-[#FAF7F1] -mx-5 sm:-mx-8 -mt-5 sm:-mt-8 px-5 sm:px-8 py-4 border-b border-[#E2DAD0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#525E58]">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#0C1512]">
                      <span className="h-7 w-7 rounded-full bg-[#BE5224]/12 text-[#BE5224] inline-flex items-center justify-center shrink-0">
                        <ShieldCheck className="h-3.5 w-3.5" />
                      </span>
                      {legalName}
                    </span>
                    <span className="rounded-full bg-white border border-[#E2DAD0] px-3 py-1 font-mono text-[11px] text-[#121A17]">
                      GST No. {gstNumber}
                    </span>
                  </div>

                  <div className="space-y-4 text-sm sm:text-[15px] text-[#525E58] leading-relaxed [&_h2]:font-display [&_h2]:text-lg sm:[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[#121A17] [&_h2]:pt-3 [&_p]:mb-3">
                    {children}
                  </div>
                </div>
              </article>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-4 lg:sticky lg:top-28">
              <aside className="space-y-5">
                <div className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_10px_26px_-16px_rgba(14,28,23,0.12)]">
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                  />
                  <div className="p-5 sm:p-6 space-y-3">
                    <h2 className="font-display text-base font-semibold text-[#121A17]">
                      Legal &amp; Help Links
                    </h2>
                    <nav aria-label="Legal navigation" className="space-y-1">
                      {LEGAL_LINKS.map((item) => {
                        const active = item.href === activePath;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                              'py-2.5 px-3 rounded-xl flex items-center justify-between text-sm transition-colors',
                              active
                                ? 'bg-[#BE5224]/10 font-semibold text-[#BE5224]'
                                : 'text-[#525E58] hover:bg-[#FAF7F1] hover:text-[#121A17]'
                            )}
                          >
                            <span>{item.label}</span>
                            <ArrowRight className={cn('h-3.5 w-3.5', active ? 'text-[#BE5224]' : 'opacity-60')} />
                          </Link>
                        );
                      })}
                    </nav>
                  </div>
                </div>

                <div className="relative bg-[#0C1512] bg-topo-dark text-white border border-white/10 rounded-2xl overflow-hidden shadow-[0_16px_38px_-18px_rgba(12,21,18,0.4)]">
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                  />
                  <div className="p-5 sm:p-6 space-y-3.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6A24C]">
                      Need Clarification?
                    </p>
                    <p className="text-sm text-white/80 leading-relaxed">
                      Reach out directly to our New Delhi expedition desk regarding permits, deposits, or trip terms.
                    </p>
                    <div className="pt-1 flex flex-col gap-2 text-xs text-white/90">
                      <a
                        href={`tel:${phone}`}
                        className="inline-flex items-center gap-2.5 rounded-full bg-white/[0.06] hover:bg-[#BE5224] border border-white/12 px-3.5 py-2 transition-colors"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#D6A24C] shrink-0" />
                        <span>{phone}</span>
                      </a>
                      <a
                        href={`mailto:${email}`}
                        className="inline-flex items-center gap-2.5 rounded-full bg-white/[0.06] hover:bg-[#BE5224] border border-white/12 px-3.5 py-2 transition-colors break-all"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#D6A24C] shrink-0" />
                        <span>{email}</span>
                      </a>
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
