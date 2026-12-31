import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { sanitizeCmsHtml } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy and Data Protection practices for Travelinkedd Odysseys LLP.',
};

async function LivePrivacyContent() {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['privacy-policy'];

  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="max-w-4xl space-y-8">
        <SectionHeading
          eyebrow={cmsPage?.subtitle || 'Legal'}
          title={cmsPage?.title || 'Privacy Policy'}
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
                {site.brand.legalName} (“{site.brand.name}”) respects your privacy and is committed to protecting personal information shared during expedition enquiries, permit processing, and reservations.
              </p>
              <h2 className="font-display text-lg font-medium text-[#141714]">Information We Collect</h2>
              <p>
                We collect contact details (name, email, phone number, country), travel preferences, and—when required for restricted-area or cross-border permits (such as Ladakh Inner Line, Sikkim, Bhutan, Nepal, or Tibet)—government ID and passport documentation.
              </p>
              <h2 className="font-display text-lg font-medium text-[#141714]">How We Use Information</h2>
              <p>
                Information is used strictly to plan your itinerary, secure official travel permits, coordinate accommodations and support vehicles, and communicate expedition updates. We do not sell personal data to third parties.
              </p>
              <h2 className="font-display text-lg font-medium text-[#141714]">Contact</h2>
              <p>
                For privacy questions, write to {site.brand.contact.email} or {site.brand.contact.supportEmail}.
              </p>
            </>
          )}
        </div>
      </Container>
    </div>
  );
}

export default function PrivacyPolicyPage() {
  getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <div className="pt-36 pb-24 bg-[#F8F6F1]">
          <Container className="max-w-4xl">
            <SectionHeading eyebrow="Legal" title="Privacy Policy" />
          </Container>
        </div>
      }
    >
      <LivePrivacyContent />
    </Suspense>
  );
}
