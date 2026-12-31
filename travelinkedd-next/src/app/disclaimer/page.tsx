import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { LegalPageLayout } from '@/components/shared/LegalPageLayout';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { sanitizeCmsHtml } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['disclaimer'];
  return {
    title: cmsPage?.seoTitle || cmsPage?.title || 'Disclaimer',
    description:
      cmsPage?.seoDescription ||
      cmsPage?.summary ||
      `Disclaimer and Terms of Use for ${site.brand.name} Expeditions.`,
  };
}

async function LiveDisclaimerContent() {
  const site = await getLiveSiteConfig();
  const cmsPage = site.pages['disclaimer'];

  return (
    <LegalPageLayout
      title={cmsPage?.title || 'Disclaimer'}
      subtitle={cmsPage?.subtitle || 'Risk & Liability Notice'}
      activePath="/disclaimer"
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
            Adventure motorcycling and 4WD overland expeditions in high-altitude and remote regions involve inherent terrain, altitude, and weather risks. While {site.brand.legalName} provides experienced leadership, chase vehicles, and emergency oxygen support, all participants travel at their own discretion and are strongly advised to carry comprehensive travel and medical evacuation insurance.
          </p>
          <p>
            Itineraries, helicopter transfers (such as Bagdogra–Gangtok), and high-pass crossings are subject to aviation, border, and weather clearances.
          </p>
        </>
      )}
    </LegalPageLayout>
  );
}

export default function DisclaimerPage() {
  const base = getDefaultSiteConfig().brand;
  return (
    <Suspense
      fallback={
        <LegalPageLayout
          title="Disclaimer"
          activePath="/disclaimer"
          legalName={base.legalName}
          gstNumber={base.gstNumber}
          phone={base.contact.phone}
          email={base.contact.email}
        >
          <p>Loading disclaimer...</p>
        </LegalPageLayout>
      }
    >
      <LiveDisclaimerContent />
    </Suspense>
  );
}
