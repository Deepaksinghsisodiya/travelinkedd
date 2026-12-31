import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { LegalPageLayout } from '@/components/shared/LegalPageLayout';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { sanitizeCmsHtml } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['terms-and-conditions'];
  return {
    title: cmsPage?.seoTitle || cmsPage?.title || 'Terms & Conditions',
    description:
      cmsPage?.seoDescription ||
      cmsPage?.summary ||
      `Terms and Conditions for ${site.brand.legalName} guided motorcycle and 4WD expeditions.`,
  };
}

async function LiveTermsContent() {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['terms-and-conditions'];

  return (
    <LegalPageLayout
      title={cmsPage?.title || 'Terms & Conditions'}
      subtitle={cmsPage?.subtitle || 'Booking & Expedition Terms'}
      activePath="/terms-and-conditions"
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
            All expeditions operated by {site.brand.legalName} (GST No. {site.brand.gstNumber}) are subject to weather windows, regional road conditions, and government permit approvals.
          </p>
          <h2>Payments &amp; Reservations</h2>
          <p>
            A 30% advance deposit is required to reserve your spot, with 100% payment completed prior to expedition departure. Payments are accepted exclusively via bank transfer or check; cash payments are not accepted.
          </p>
          <h2>Driver &amp; Rider Requirements</h2>
          <p>
            Participants driving 4×4 vehicles or riding motorcycles must carry a valid original driver’s license and appropriate international driving permit where applicable. Protective riding gear and adherence to convoy safety briefings are mandatory.
          </p>
          <h2>Route &amp; Weather Flexibility</h2>
          <p>
            High-altitude passes in the Himalayas and Central Asia are subject to sudden weather shifts. {site.brand.name} reserves the right to modify daily stages or activate buffer days in the interest of group safety.
          </p>
        </>
      )}
    </LegalPageLayout>
  );
}

export default function TermsPage() {
  const base = getDefaultSiteConfig().brand;
  return (
    <Suspense
      fallback={
        <LegalPageLayout
          title="Terms & Conditions"
          activePath="/terms-and-conditions"
          legalName={base.legalName}
          gstNumber={base.gstNumber}
          phone={base.contact.phone}
          email={base.contact.email}
        >
          <p>Loading terms...</p>
        </LegalPageLayout>
      }
    >
      <LiveTermsContent />
    </Suspense>
  );
}
