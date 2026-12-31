import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { LegalPageLayout } from '@/components/shared/LegalPageLayout';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { sanitizeCmsHtml } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['privacy-policy'];
  return {
    title: cmsPage?.seoTitle || cmsPage?.title || 'Privacy Policy',
    description:
      cmsPage?.seoDescription ||
      cmsPage?.summary ||
      `Privacy Policy and Data Protection practices for ${site.brand.legalName}.`,
  };
}

async function LivePrivacyContent() {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['privacy-policy'];

  return (
    <LegalPageLayout
      title={cmsPage?.title || 'Privacy Policy'}
      subtitle={cmsPage?.subtitle || 'Legal & Data Protection'}
      activePath="/privacy-policy"
      legalName={site.brand.legalName}
      gstNumber={site.brand.gstNumber}
      phone={site.brand.contact.phone}
      email={site.brand.contact.email}
    >
      {cmsPage?.bodyHtml ? (
        <div dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(cmsPage.bodyHtml) }} />
      ) : (
        <>
          <p>
            {site.brand.legalName} (“{site.brand.name}”) respects your privacy and is committed to protecting personal information shared during expedition enquiries, permit processing, and reservations.
          </p>
          <h2>Information We Collect</h2>
          <p>
            We collect contact details (name, email, phone number, country), travel preferences, and—when required for restricted-area or cross-border permits (such as Ladakh Inner Line, Sikkim, Bhutan, Nepal, or Tibet)—government ID and passport documentation.
          </p>
          <h2>How We Use Information</h2>
          <p>
            Information is used strictly to plan your itinerary, secure official travel permits, coordinate accommodations and support vehicles, and communicate expedition updates. We do not sell personal data to third parties.
          </p>
          <h2>Contact</h2>
          <p>
            For privacy questions, write to {site.brand.contact.email} or {site.brand.contact.supportEmail}.
          </p>
        </>
      )}
    </LegalPageLayout>
  );
}

export default function PrivacyPolicyPage() {
  const base = getDefaultSiteConfig().brand;
  return (
    <Suspense
      fallback={
        <LegalPageLayout
          title="Privacy Policy"
          activePath="/privacy-policy"
          legalName={base.legalName}
          gstNumber={base.gstNumber}
          phone={base.contact.phone}
          email={base.contact.email}
        >
          <p>Loading policy...</p>
        </LegalPageLayout>
      }
    >
      <LivePrivacyContent />
    </Suspense>
  );
}
