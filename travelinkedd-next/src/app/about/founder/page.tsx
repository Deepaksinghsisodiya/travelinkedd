import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Quote, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { PageBanner } from '@/components/shared/PageBanner';
import { Button } from '@/components/atoms/Button';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { sanitizeCmsHtml, isDynamicMediaUrl } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['founder-story'];
  return {
    title: cmsPage?.seoTitle || `Founder — ${site.brand.founder.name} (${site.brand.founder.alias})`,
    description:
      cmsPage?.seoDescription ||
      cmsPage?.summary ||
      `Meet ${site.brand.founder.name}, popularly known as ${site.brand.founder.alias}, ${site.brand.founder.title} of ${site.brand.name} Expeditions.`,
  };
}

async function LiveFounderContent() {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['founder-story'];

  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/expeditions/ladakh.jpg"
        imageAlt="Himalayan road led by Arpan Dasgupta"
        eyebrow={cmsPage?.subtitle || site.brand.founder.title}
        title={cmsPage?.title || `${site.brand.founder.name} (${site.brand.founder.alias})`}
        description={
          cmsPage?.summary ||
          'Avid motorcycle rider, 4×4 SUV driving enthusiast, and Founder of Travelinkedd Expeditions.'
        }
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'About Us', href: '/about' },
          { label: 'Founder' },
        ]}
      />

      <section className="section-py bg-topo-light">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <Reveal className="lg:col-span-5 lg:sticky lg:top-32">
              <div className="relative p-2.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-[#BE5224]/50 rounded-tl-md"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-[#BE5224]/50 rounded-br-md"
                />
                <div className="group relative aspect-[4/4.3] rounded-2xl overflow-hidden border border-[#E2DAD0] bg-[#0C1512] shadow-[0_24px_52px_-18px_rgba(12,21,18,0.28)]">
                  <Image
                    src={site.brand.founder.image}
                    alt={`${site.brand.founder.name} (${site.brand.founder.alias})`}
                    fill
                    priority
                    unoptimized={isDynamicMediaUrl(site.brand.founder.image)}
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#08100D]/92 via-[#08100D]/45 to-transparent pointer-events-none" />
                  <div className="absolute inset-x-3.5 bottom-3.5 rounded-xl bg-[#08100D]/76 backdrop-blur-md border border-white/14 px-4 py-3 text-white">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
                      {site.brand.founder.title}
                    </p>
                    <p className="font-display text-lg font-semibold mt-0.5">
                      {site.brand.founder.name} ({site.brand.founder.alias})
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7 space-y-6">
              <div className="relative bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_30px_-16px_rgba(12,21,18,0.14)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                />
                <div className="relative p-6 sm:p-8">
                  <Quote
                    aria-hidden="true"
                    className="h-12 w-12 text-[#BE5224]/15 absolute top-5 right-5 pointer-events-none"
                  />
                  <blockquote className="relative z-10 font-editorial italic text-xl sm:text-2xl lg:text-[28px] text-[#0C1512] leading-snug border-l-2 border-[#BE5224] pl-5">
                    “{site.brand.founder.quote}”
                  </blockquote>
                </div>
              </div>

              <div className="bg-white border border-[#E2DAD0] rounded-2xl p-6 sm:p-8 shadow-[0_10px_26px_-16px_rgba(12,21,18,0.1)]">
                {cmsPage?.bodyHtml ? (
                  <div
                    className="space-y-4 text-sm sm:text-base text-[#525E58] leading-relaxed [&_p]:mb-4"
                    dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(cmsPage.bodyHtml) }}
                  />
                ) : (
                  <div className="space-y-4 text-sm sm:text-base text-[#525E58] leading-relaxed">
                    <p>
                      After 22 years in the corporate world, I embraced my passion for motorcycle riding and 4×4 SUVs by founding Travelinkedd. This shift transformed my life, combining my love for tough terrains and the thrill of exploration.
                    </p>
                    <p>
                      My journey into travel began with an academic interest in geography and evolved through my education in Tourism and Travel Management. This lifelong passion encourages others to travel, open new realms, and find themselves in the process.
                    </p>
                  </div>
                )}
              </div>

              <div className="bg-[#0C1512] bg-topo-dark text-white border border-white/10 rounded-2xl overflow-hidden shadow-[0_18px_40px_-20px_rgba(12,21,18,0.42)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                />
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <span className="h-10 w-10 rounded-full bg-[#BE5224]/20 border border-[#BE5224]/45 text-[#E8BE72] flex items-center justify-center shrink-0">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6A24C]">
                        Official Accreditation
                      </p>
                      <p className="text-sm font-semibold text-white mt-0.5">
                        {site.brand.partnerBadge}
                      </p>
                      <p className="text-xs text-white/70 mt-0.5">
                        {site.brand.legalName} • GST No. {site.brand.gstNumber}
                      </p>
                    </div>
                  </div>
                  <div className="relative h-9 w-28 bg-white rounded-lg px-2 py-1 shrink-0">
                    <Image
                      src="/images/trust/google-review.png"
                      alt="Verified Google Reviews"
                      fill
                      sizes="112px"
                      className="object-contain p-1"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-1 flex flex-col sm:flex-row gap-3">
                <Button href="/expeditions" variant="primary" className="w-full sm:w-auto">
                  Explore Expeditions
                </Button>
                <Button href="/contact" variant="outline" className="w-full sm:w-auto">
                  Connect With {site.brand.founder.alias}
                </Button>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </div>
  );
}

export default function FounderPage() {
  const base = getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <PageBanner
          image="/images/expeditions/ladakh.jpg"
          imageAlt="Founder"
          eyebrow={base.brand.founder.title}
          title={base.brand.founder.name}
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'About Us', href: '/about' }, { label: 'Founder' }]}
        />
      }
    >
      <LiveFounderContent />
    </Suspense>
  );
}
