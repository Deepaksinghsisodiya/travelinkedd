import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/atoms/Container';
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

      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/4.3] rounded-2xl overflow-hidden border border-[#E2DAD0] bg-[#0C1512] shadow-[0_18px_40px_-16px_rgba(14,28,23,0.22)]">
                <Image
                  src={site.brand.founder.image}
                  alt={`${site.brand.founder.name} (${site.brand.founder.alias})`}
                  fill
                  priority
                  unoptimized={isDynamicMediaUrl(site.brand.founder.image)}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#08100D]/90 via-[#08100D]/40 to-transparent text-white">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
                    {site.brand.founder.title}
                  </p>
                  <p className="font-display text-lg font-semibold mt-0.5">
                    {site.brand.founder.name} ({site.brand.founder.alias})
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <blockquote className="font-editorial italic text-xl sm:text-2xl lg:text-[28px] text-[#0C1512] leading-snug border-l-2 border-[#BE5224] pl-5">
                “{site.brand.founder.quote}”
              </blockquote>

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

              <div className="bg-white border border-[#E2DAD0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#BE5224]">
                    Official Accreditation
                  </p>
                  <p className="text-sm font-semibold text-[#121A17] mt-0.5">
                    {site.brand.partnerBadge}
                  </p>
                  <p className="text-xs text-[#525E58] mt-0.5">
                    {site.brand.legalName} • GST No. {site.brand.gstNumber}
                  </p>
                </div>
                <div className="relative h-8 w-28 shrink-0">
                  <Image
                    src="/images/trust/google-review.png"
                    alt="Verified Google Reviews"
                    fill
                    sizes="112px"
                    className="object-contain object-left sm:object-right"
                  />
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
            </div>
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
