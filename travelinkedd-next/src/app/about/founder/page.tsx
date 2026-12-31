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
  title: 'Founder — Arpan Dasgupta (ADG)',
  description:
    'Meet Arpan Dasgupta, popularly known as ADG, Founder & Curator-In-Chief of Travelinkedd Expeditions.',
};

async function LiveFounderContent() {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['founder-story'];

  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/4.2] overflow-hidden border border-[#DDD6C9] bg-[#14241B]">
              <Image
                src={site.brand.founder.image}
                alt={`${site.brand.founder.name} (${site.brand.founder.alias})`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <SectionHeading
              eyebrow={cmsPage?.subtitle || site.brand.founder.title}
              title={cmsPage?.title || `${site.brand.founder.name} (${site.brand.founder.alias})`}
              description={
                cmsPage?.summary ||
                'Avid motorcycle rider, 4×4 SUV driving enthusiast, and Founder of Travelinkedd.'
              }
            />
            {cmsPage?.bodyHtml ? (
              <div
                className="space-y-4 text-base text-[#525852] leading-relaxed [&_p]:mb-4"
                dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(cmsPage.bodyHtml) }}
              />
            ) : (
              <div className="space-y-4 text-base text-[#525852] leading-relaxed">
                <p>
                  “After 22 years in the corporate world, I embraced my passion for motorcycle riding and 4×4 SUVs by founding Travelinkedd. This shift transformed my life, combining my love for tough terrains and the thrill of exploration.”
                </p>
                <p>
                  “My journey into travel began with an academic interest in geography and evolved through my education in Tourism and Travel Management. This lifelong passion encourages others to travel, open new realms, and find themselves in the process.”
                </p>
              </div>
            )}
            <div className="pt-2 flex flex-wrap gap-4">
              <Button href="/expeditions" variant="primary">
                Explore Expeditions
              </Button>
              <Button href="/contact" variant="outline">
                Connect With {site.brand.founder.alias}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}

export default function FounderPage() {
  const base = getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <div className="pt-36 pb-24 bg-[#F8F6F1]">
          <Container>
            <SectionHeading eyebrow={base.brand.founder.title} title={base.brand.founder.name} />
          </Container>
        </div>
      }
    >
      <LiveFounderContent />
    </Suspense>
  );
}
