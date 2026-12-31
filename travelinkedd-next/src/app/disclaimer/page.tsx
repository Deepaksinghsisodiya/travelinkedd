import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { sanitizeCmsHtml } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description: 'Disclaimer and Terms of Use for Travelinkedd Expeditions.',
};

async function LiveDisclaimerContent() {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['disclaimer'];

  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="max-w-4xl space-y-8">
        <SectionHeading
          eyebrow={cmsPage?.subtitle || 'Legal'}
          title={cmsPage?.title || 'Disclaimer'}
        />
        <div className="bg-white border border-[#DDD6C9] p-8 space-y-5 text-sm text-[#525852] leading-relaxed">
          {cmsPage?.bodyHtml ? (
            <div
              className="space-y-4 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-medium [&_h2]:text-[#141714] [&_p]:mb-3"
              dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(cmsPage.bodyHtml) }}
            />
          ) : (
            <>
              <p>
                Adventure motorcycling and 4WD overland expeditions in high-altitude and remote regions involve inherent terrain, altitude, and weather risks. While {site.brand.legalName} provides experienced leadership, chase vehicles, and emergency oxygen support, all participants travel at their own discretion and are strongly advised to carry comprehensive travel and medical evacuation insurance.
              </p>
              <p>
                Itineraries, helicopter transfers (such as Bagdogra–Gangtok), and high-pass crossings are subject to aviation, border, and weather clearances.
              </p>
            </>
          )}
        </div>
      </Container>
    </div>
  );
}

export default function DisclaimerPage() {
  getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <div className="pt-36 pb-24 bg-[#F8F6F1]">
          <Container className="max-w-4xl">
            <SectionHeading eyebrow="Legal" title="Disclaimer" />
          </Container>
        </div>
      }
    >
      <LiveDisclaimerContent />
    </Suspense>
  );
}
