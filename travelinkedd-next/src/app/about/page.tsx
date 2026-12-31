import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { Button } from '@/components/atoms/Button';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { sanitizeCmsHtml } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Founded by Arpan Dasgupta (ADG) after 22 years in the corporate world, Travelinkedd curates luxury motorcycle and 4x4 expeditions across India and Asia.',
};

async function LiveAboutContent() {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['about-us'];
  const associates = site.associates;

  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1] space-y-20">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow={cmsPage?.subtitle || 'About Travelinkedd'}
          title={cmsPage?.title || 'Your Ultimate Partner in Bringing Unique Experiences'}
          description={
            cmsPage?.summary ||
            'Founded by passionate travelers, our mission is to curate unforgettable journeys that cater to your thirst for exploration and discovery.'
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5 text-base text-[#525852] leading-relaxed">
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
            <div className="pt-2 flex flex-wrap gap-4">
              <Button href="/about/founder" variant="primary">
                Meet {site.brand.founder.name} ({site.brand.founder.alias})
              </Button>
              <Button href="/expeditions" variant="outline">
                Explore Expeditions
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] overflow-hidden border border-[#DDD6C9] bg-[#14241B]">
              <Image
                src="/images/hero/intro-expeditions.png"
                alt={`${site.brand.name} Expeditions`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </Container>

      <section className="bg-[#14241B] text-[#F8F6F1] py-16">
        <Container className="space-y-8">
          <SectionHeading
            light
            eyebrow="Leadership & Global Network"
            title="Our Team & International Associates"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {associates.map((person) => (
              <div key={person.id} className="bg-[#1B2E23] border border-white/10 p-5 space-y-2">
                <p className="font-display text-lg font-medium text-white">{person.name}</p>
                <p className="text-xs text-[#D9922B]">{person.role}</p>
                <p className="text-xs text-white/75">
                  {[person.city, person.country].filter(Boolean).join(', ')}
                </p>
                <p className="text-xs text-white/60">{person.phone}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container className="text-center space-y-4">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C85A28]">
          {site.brand.partnerBadge}
        </p>
        <h2 className="font-display text-3xl font-medium">Ready to Ride or Drive With Us?</h2>
        <Button href="/contact" variant="secondary">
          Get in Touch
        </Button>
      </Container>
    </div>
  );
}

function AboutFallback() {
  const site = getDefaultSiteConfig();
  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container>
        <SectionHeading
          eyebrow="About Travelinkedd"
          title="Your Ultimate Partner in Bringing Unique Experiences"
          description={site.brand.description}
        />
      </Container>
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
