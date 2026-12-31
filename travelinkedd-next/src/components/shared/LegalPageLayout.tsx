import React from 'react';
import Link from 'next/link';
import { Phone, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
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

      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <article className="lg:col-span-8 bg-white border border-[#E2DAD0] rounded-2xl p-5 sm:p-8 shadow-[0_8px_24px_-14px_rgba(14,28,23,0.08)] space-y-5">
              <div className="pb-4 border-b border-[#E2DAD0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#525E58]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0C1512]">
                  <ShieldCheck className="h-4 w-4 text-[#BE5224]" />
                  {legalName}
                </span>
                <span>GST No. {gstNumber}</span>
              </div>

              <div className="space-y-4 text-sm sm:text-[15px] text-[#525E58] leading-relaxed [&_h2]:font-display [&_h2]:text-lg sm:[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[#121A17] [&_h2]:pt-2 [&_p]:mb-3">
                {children}
              </div>
            </article>

            <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
              <div className="bg-white border border-[#E2DAD0] rounded-2xl p-5 sm:p-6 space-y-3">
                <h2 className="font-display text-base font-semibold text-[#121A17]">
                  Legal &amp; Help Links
                </h2>
                <nav aria-label="Legal navigation" className="divide-y divide-[#E2DAD0]">
                  {LEGAL_LINKS.map((item) => {
                    const active = item.href === activePath;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          'py-2.5 flex items-center justify-between text-sm transition-colors',
                          active
                            ? 'font-semibold text-[#BE5224]'
                            : 'text-[#525E58] hover:text-[#121A17]'
                        )}
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="bg-[#0C1512] text-white rounded-2xl p-5 sm:p-6 space-y-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6A24C]">
                  Need Clarification?
                </p>
                <p className="text-sm text-white/80 leading-relaxed">
                  Reach out directly to our New Delhi expedition desk regarding permits, deposits, or trip terms.
                </p>
                <div className="pt-1 space-y-2 text-xs text-white/85">
                  <a href={`tel:${phone}`} className="flex items-center gap-2 hover:text-white">
                    <Phone className="h-3.5 w-3.5 text-[#D6A24C]" />
                    {phone}
                  </a>
                  <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-white break-all">
                    <Mail className="h-3.5 w-3.5 text-[#D6A24C] shrink-0" />
                    {email}
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </div>
  );
}
