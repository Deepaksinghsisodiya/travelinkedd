import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { sanitizeCmsHtml } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and Conditions for Travelinkedd Odysseys LLP guided motorcycle and 4WD expeditions.',
};

async function LiveTermsContent() {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['terms-and-conditions'];

  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="max-w-4xl space-y-8">
        <SectionHeading
          eyebrow={cmsPage?.subtitle || 'Legal'}
          title={cmsPage?.title || 'Terms & Conditions'}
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
                All expeditions operated by {site.brand.legalName} (GST No. {site.brand.gstNumber}) are subject to weather windows, regional road conditions, and government permit approvals.
              </p>
              <h2 className="font-display text-lg font-medium text-[#141714]">Payments &amp; Reservations</h2>
              <p>
                A 30% advance deposit is required to reserve your spot, with 100% payment completed prior to expedition departure. Payments are accepted exclusively via bank transfer or check; cash payments are not accepted.
              </p>
              <h2 className="font-display text-lg font-medium text-[#141714]">Driver &amp; Rider Requirements</h2>
              <p>
                Participants driving 4×4 vehicles or riding motorcycles must carry a valid original driver’s license and appropriate international driving permit where applicable. Protective riding gear and adherence to convoy safety briefings are mandatory.
              </p>
              <h2 className="font-display text-lg font-medium text-[#141714]">Route &amp; Weather Flexibility</h2>
              <p>
                High-altitude passes in the Himalayas and Central Asia are subject to sudden weather shifts. {site.brand.name} reserves the right to modify daily stages or activate buffer days in the interest of group safety.
              </p>
            </>
          )}
        </div>
      </Container>
    </div>
  );
}

export default function TermsPage() {
  getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <div className="pt-36 pb-24 bg-[#F8F6F1]">
          <Container className="max-w-4xl">
            <SectionHeading eyebrow="Legal" title="Terms & Conditions" />
          </Container>
        </div>
      }
    >
      <LiveTermsContent />
    </Suspense>
  );
}
