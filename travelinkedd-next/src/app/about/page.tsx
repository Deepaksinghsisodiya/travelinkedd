import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { MapPin, Phone } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { PageBanner } from '@/components/shared/PageBanner';
import { TrustCredentialsBar } from '@/components/shared/TrustCredentialsBar';
import { Button } from '@/components/atoms/Button';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { isDynamicMediaUrl, sanitizeCmsHtml } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['about-us'];
  return {
    title: cmsPage?.seoTitle || 'About Us',
    description:
      cmsPage?.seoDescription ||
      cmsPage?.summary ||
      'Founded by Arpan Dasgupta (ADG) after 22 years in the corporate world, Travelinkedd curates luxury motorcycle and 4x4 expeditions across India and Asia.',
  };
}

async function LiveAboutContent() {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['about-us'];
  const associates = site.associates;

  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/hero/banner-2.webp"
        imageAlt="Travelinkedd Expeditions across the Himalayas"
        eyebrow={cmsPage?.subtitle || 'About Travelinkedd'}
        title={cmsPage?.title || 'Your Ultimate Partner in Bringing Unique Experiences'}
        description={
          cmsPage?.summary ||
          'Founded by passionate travelers, our mission is to curate unforgettable journeys that cater to your thirst for exploration and discovery.'
        }
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'About Us' },
        ]}
      />

      <TrustCredentialsBar
        partnerBadge={site.brand.partnerBadge}
        experienceYears={site.brand.experienceYears}
        legalName={site.brand.legalName}
      />

      <section className="section-py bg-topo-light">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
            <Reveal className="lg:col-span-6">
              <div className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_14px_34px_-18px_rgba(14,28,23,0.14)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                />
                <div className="p-5 sm:p-8 space-y-5 text-sm sm:text-base text-[#525E58] leading-relaxed">
                  <div className="flex items-center gap-2.5">
                    <span className="h-[2px] w-7 rounded-full bg-gradient-to-r from-[#BE5224] to-[#D6A24C] shrink-0" />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BE5224]">
                      About {site.brand.name}
                    </p>
                  </div>
                  {cmsPage?.bodyHtml ? (
                    <div
                      className="[&_p]:mb-4 [&_p:first-child]:text-[#121A17] [&_p:first-child]:font-medium"
                      dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(cmsPage.bodyHtml) }}
                    />
                  ) : (
                    <>
                      <p className="text-[#121A17] font-medium">
                        At Travelinkedd, we are a team of seasoned travel enthusiasts with extensive experience in organizing bespoke travel experiences. From off-the-beaten-path adventures to luxurious getaways, we craft personalized itineraries that resonate with your travel dreams.
                      </p>
                      <p>
                        With 22 years of experience in the corporate &amp; travel world, Travelinkedd has built deep expertise in experiential tours and large group expeditions for individual travellers and corporations in India and internationally.
                      </p>
                      <p>
                        By choosing our motorcycle or 4×4 tours, you are not just selecting a trip—you are embracing a journey infused with passion, safety, heart, and soul.
                      </p>
                    </>
                  )}
                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <Button href="/about/founder" variant="primary" className="w-full sm:w-auto">
                      Meet {site.brand.founder.name} ({site.brand.founder.alias})
                    </Button>
                    <Button href="/expeditions" variant="outline" className="w-full sm:w-auto">
                      Explore Expeditions
                    </Button>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-6">
              <div className="relative p-2.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-[#BE5224]/50 rounded-tl-md"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-[#BE5224]/50 rounded-br-md"
                />
                <div className="group relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#E2DAD0] bg-[#0C1512] shadow-[0_24px_50px_-18px_rgba(12,21,18,0.28)]">
                  <Image
                    src={site.brand.aboutSectionImage}
                    alt={`${site.brand.name} Expeditions`}
                    fill
                    unoptimized={isDynamicMediaUrl(site.brand.aboutSectionImage)}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#08100D]/88 via-[#08100D]/30 to-transparent pointer-events-none" />
                  <div className="absolute inset-x-3.5 bottom-3.5 rounded-xl bg-[#08100D]/76 backdrop-blur-md border border-white/14 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-white">
                    <span className="font-display text-sm font-semibold text-[#E8BE72]">
                      {site.brand.experienceYears}+ Years
                    </span>
                    <span className="text-[11px] font-medium text-white/90 leading-snug break-words">
                      {site.brand.partnerBadge}
                    </span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="bg-[#0C1512] bg-topo-dark text-white section-py border-y border-white/10">
        <Container className="space-y-6 sm:space-y-8">
          <SectionHeading
            light
            eyebrow="Leadership & Global Network"
            title="Our Team & International Associates"
            description="Dedicated regional representatives supporting international riders and self-drive guests across six countries."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {associates.map((person, idx) => (
              <Reveal key={person.id} delay={Math.min(idx * 0.05, 0.25)}>
                <div className="group h-full bg-white/[0.04] backdrop-blur-xs border border-white/12 hover:border-[#D6A24C]/45 hover:-translate-y-1 rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="relative w-14 h-14 rounded-full shrink-0 overflow-hidden bg-[#1B4D3E] ring-2 ring-[#D6A24C]/35 group-hover:ring-[#D6A24C] transition-all">
                      {person.image ? (
                        <Image
                          src={person.image}
                          alt={person.name}
                          fill
                          unoptimized={isDynamicMediaUrl(person.image)}
                          sizes="56px"
                          className="object-cover object-top"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-white">
                          {person.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="font-display text-base font-semibold text-white break-words leading-snug">
                        {person.name}
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D6A24C] leading-snug break-words">
                        {person.role}
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-white/75 min-w-0">
                      <MapPin className="h-3.5 w-3.5 text-[#D6A24C] shrink-0" />
                      <span className="break-words leading-snug">
                        {[person.city, person.country].filter(Boolean).join(', ')}
                      </span>
                    </span>
                    {person.phone && (
                      <a
                        href={`tel:${person.phone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] hover:bg-[#BE5224] border border-white/12 px-2.5 py-1 text-[11px] font-medium text-white/90 transition-colors shrink-0"
                      >
                        <Phone className="h-3 w-3 text-[#D6A24C]" />
                        {person.phone}
                      </a>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-py bg-topo-light">
        <Container>
          <Reveal>
            <div className="relative bg-[#0C1512] bg-topo-dark text-white rounded-3xl overflow-hidden border border-[#D6A24C]/25 shadow-[0_24px_54px_-20px_rgba(12,21,18,0.45)]">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_50%_0%,rgba(190,82,36,0.18),transparent_65%)] pointer-events-none"
              />
              <div className="relative z-10 p-7 sm:p-11 text-center space-y-4">
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D6A24C]">
                  {site.brand.partnerBadge}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-white">
                  Ready to Ride or Drive With Us?
                </h2>
                <p className="text-sm sm:text-base text-white/78 max-w-xl mx-auto leading-relaxed">
                  Connect with our New Delhi expedition desk to plan your spot on a 2027 departure or build a private convoy.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                  <Button href="/contact" variant="primary" className="w-full sm:w-auto">
                    Get in Touch
                  </Button>
                  <Button href="/upcoming-tours" variant="light" className="w-full sm:w-auto">
                    View Upcoming Tours
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}

function AboutFallback() {
  const site = getDefaultSiteConfig();
  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/hero/banner-2.webp"
        imageAlt="Travelinkedd Expeditions"
        eyebrow="About Travelinkedd"
        title="Your Ultimate Partner in Bringing Unique Experiences"
        description={site.brand.description}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'About Us' }]}
      />
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<AboutFallback />}>
      <LiveAboutContent />
    </Suspense>
  );
}
