import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/atoms/Container';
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

      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5 text-sm sm:text-base text-[#525E58] leading-relaxed">
              {cmsPage?.bodyHtml ? (
                <div
                  className="[&_p]:mb-4"
                  dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(cmsPage.bodyHtml) }}
                />
              ) : (
                <>
                  <p>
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

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#E2DAD0] bg-[#0C1512] shadow-[0_18px_40px_-16px_rgba(14,28,23,0.22)]">
                <Image
                  src={site.brand.aboutSectionImage}
                  alt={`${site.brand.name} Expeditions`}
                  fill
                  unoptimized={isDynamicMediaUrl(site.brand.aboutSectionImage)}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-[#0C1512] text-white py-9 sm:py-12 lg:py-14">
        <Container className="space-y-6 sm:space-y-8">
          <SectionHeading
            light
            eyebrow="Leadership & Global Network"
            title="Our Team & International Associates"
            description="Dedicated regional representatives supporting international riders and self-drive guests across six countries."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {associates.map((person) => (
              <div
                key={person.id}
                className="bg-[#08100D]/75 border border-white/12 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5"
              >
                <div className="relative w-12 h-12 rounded-full shrink-0 overflow-hidden bg-[#1B4D3E] border border-white/20">
                  {person.image ? (
                    <Image
                      src={person.image}
                      alt={person.name}
                      fill
                      unoptimized={isDynamicMediaUrl(person.image)}
                      sizes="48px"
                      className="object-cover object-top"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-white">
                      {person.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="font-display text-base font-semibold text-white truncate">{person.name}</p>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D6A24C] leading-snug">
                    {person.role}
                  </p>
                  <p className="text-xs text-white/75">
                    {[person.city, person.country].filter(Boolean).join(', ')}
                  </p>
                  {person.phone && (
                    <a
                      href={`tel:${person.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-block text-xs text-white/65 hover:text-white pt-0.5"
                    >
                      {person.phone}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-8 sm:py-12">
        <Container>
          <div className="bg-white border border-[#E2DAD0] rounded-2xl p-6 sm:p-10 text-center space-y-4 shadow-[0_8px_24px_-14px_rgba(14,28,23,0.1)]">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#BE5224]">
              {site.brand.partnerBadge}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17]">
              Ready to Ride or Drive With Us?
            </h2>
            <p className="text-sm text-[#525E58] max-w-xl mx-auto">
              Connect with our New Delhi expedition desk to plan your spot on a 2027 departure or build a private convoy.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1">
              <Button href="/contact" variant="primary" className="w-full sm:w-auto">
                Get in Touch
              </Button>
              <Button href="/upcoming-tours" variant="outline" className="w-full sm:w-auto">
                View Upcoming Tours
              </Button>
            </div>
          </div>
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
