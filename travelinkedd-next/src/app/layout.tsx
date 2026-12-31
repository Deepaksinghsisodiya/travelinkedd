import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Sora, Inter, Cormorant_Garamond } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';
import { siteConfig } from '@/config/site';
import { SmoothScroll } from '@/components/animations/SmoothScroll';
import { ScrollProgress } from '@/components/animations/ScrollProgress';
import { CursorPill } from '@/components/animations/CursorPill';
import { IntroCurtain } from '@/components/animations/IntroCurtain';
import { CompareProvider } from '@/components/expeditions/CompareProvider';
import { Navbar } from '@/components/organisms/Navbar';
import { Footer } from '@/components/organisms/Footer';
import { WhatsAppButton } from '@/components/shared/WhatsAppButton';
import { getLiveSiteConfig } from '@/lib/live-catalog';

import Image from 'next/image';
import { Phone, Mail, MessageCircle } from 'lucide-react';
import { formatWhatsAppUrl, isDynamicMediaUrl } from '@/lib/utils';

async function LiveSiteShell({ children }: { children: React.ReactNode }) {
  const siteData = await getLiveSiteConfig();
  const { features, brand } = siteData;

  if (features.maintenanceMode) {
    const waUrl = formatWhatsAppUrl(
      brand.contact.whatsappIndia,
      `Hi ${brand.name}, I visited your website during maintenance and need assistance.`
    );
    return (
      <div className="min-h-screen bg-[#0C1512] text-[#F4F0E8] flex items-center justify-center p-6">
        <div className="max-w-lg w-full text-center space-y-6 bg-[#08100D]/80 border border-white/15 rounded-2xl p-8 sm:p-10 shadow-2xl">
          <div className="relative h-10 w-44 mx-auto">
            <Image
              src={brand.logoUrl || '/images/logo/logo-travelinkedd.svg'}
              alt={`${brand.name} Expeditions`}
              fill
              unoptimized={isDynamicMediaUrl(brand.logoUrl)}
              className="object-contain brightness-0 invert"
            />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6A24C]">
            Scheduled Maintenance
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            We&apos;ll Be Back Shortly
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">{features.maintenanceMessage}</p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] rounded-full inline-flex items-center justify-center gap-2 bg-[#BE5224] hover:bg-[#9E421B] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Desk
            </a>
            <a
              href={`tel:${brand.contact.phone}`}
              className="min-h-[44px] rounded-full inline-flex items-center justify-center gap-2 border border-white/25 hover:border-[#D6A24C] text-white px-5 py-2.5 text-xs font-semibold transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-[#D6A24C]" />
              {brand.contact.phone}
            </a>
          </div>
          <p className="text-xs text-white/55 inline-flex items-center justify-center gap-1.5">
            <Mail className="h-3.5 w-3.5" />
            {brand.contact.email}
          </p>
        </div>
      </div>
    );
  }

  return (
    <SmoothScroll>
      <CompareProvider enabled={features.enableCompareFeature}>
        {features.enableIntroCurtain && <IntroCurtain />}
        <CursorPill />
        <ScrollProgress />
        <Navbar siteData={siteData} />
        <main className="flex-1 w-full min-w-0 overflow-x-clip">{children}</main>
        <Footer siteData={siteData} />
        {features.enableWhatsAppButton && <WhatsAppButton phone={brand.contact.whatsappIndia} />}
      </CompareProvider>
    </SmoothScroll>
  );
}

const sora = Sora({
  variable: '--font-sora',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export async function generateMetadata(): Promise<Metadata> {
  const siteData = await getLiveSiteConfig();
  const brand = siteData.brand;
  const defaultTitle = `${brand.name} | ${brand.tagline}`;
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: defaultTitle,
      template: `%s | ${brand.name} Expeditions`,
    },
    description: brand.description,
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: siteConfig.url,
      siteName: brand.name,
      title: defaultTitle,
      description: brand.description,
      images: [
        {
          url: siteData.hero.slides[0]?.src || '/images/hero/ladakh-hero.jpg',
          width: 1024,
          height: 683,
          alt: `${brand.name} Expeditions`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: defaultTitle,
      description: brand.description,
    },
  };
}

async function LiveOrgSchema() {
  const siteData = await getLiveSiteConfig();
  const brand = siteData.brand;
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: brand.legalName,
    alternateName: brand.name,
    url: siteConfig.url,
    telephone: brand.contact.phone,
    email: brand.contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: brand.contact.address,
      addressCountry: 'IN',
    },
    sameAs: [brand.social.instagram, brand.social.facebook, brand.social.youtube, brand.social.linkedin].filter(Boolean),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
    />
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sora.variable} ${inter.variable} ${cormorant.variable} min-h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-[100dvh] flex flex-col bg-[#F4F0E8] text-[#121A17] selection:bg-[#BE5224]/20 selection:text-[#121A17]"
      >
        <Suspense fallback={null}>
          <LiveOrgSchema />
        </Suspense>
        <Suspense
          fallback={
            <SmoothScroll>
              <CompareProvider>
                <ScrollProgress />
                <Navbar />
                <main className="flex-1 w-full min-w-0 overflow-x-clip">{children}</main>
                <Footer />
                <WhatsAppButton />
              </CompareProvider>
            </SmoothScroll>
          }
        >
          <LiveSiteShell>{children}</LiveSiteShell>
        </Suspense>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
