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

async function LiveNavbar() {
  const siteData = await getLiveSiteConfig();
  return <Navbar siteData={siteData} />;
}

async function LiveFooter() {
  const siteData = await getLiveSiteConfig();
  return <Footer siteData={siteData} />;
}

async function LiveWhatsApp() {
  const siteData = await getLiveSiteConfig();
  return <WhatsAppButton phone={siteData.brand.contact.whatsappIndia} />;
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

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: 'Travelinkedd | Guided Nepal, Tibet & Himalaya Bike/4x4 Tours',
    template: '%s | Travelinkedd Expeditions',
  },
  description: siteConfig.description,
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: 'Travelinkedd | Guided Nepal, Tibet & Himalaya Bike/4x4 Tours',
    description: siteConfig.description,
    images: [{ url: '/images/hero/ladakh-hero.jpg', width: 1024, height: 683, alt: 'Travelinkedd Expeditions' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Travelinkedd | Guided Nepal, Tibet & Himalaya Bike/4x4 Tours',
    description: siteConfig.description,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: siteConfig.legalName,
    alternateName: siteConfig.name,
    url: siteConfig.url,
    telephone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Flat No 97, LIG Flat Pkt 1, Phase 2 Sector 14, Dwarka, N.S.I.T. Dwarka',
      addressLocality: 'South West Delhi',
      postalCode: '110078',
      addressCountry: 'IN',
    },
    sameAs: [siteConfig.social.instagram, siteConfig.social.facebook, siteConfig.social.youtube],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sora.variable} ${inter.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#F4F0E8] text-[#121A17] selection:bg-[#BE5224]/20 selection:text-[#121A17]"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <SmoothScroll>
          <CompareProvider>
            <IntroCurtain />
            <CursorPill />
            <ScrollProgress />
            <Suspense fallback={<Navbar />}>
              <LiveNavbar />
            </Suspense>
            <main className="flex-1">{children}</main>
            <Suspense fallback={<Footer />}>
              <LiveFooter />
            </Suspense>
            <Suspense fallback={<WhatsAppButton />}>
              <LiveWhatsApp />
            </Suspense>
          </CompareProvider>
        </SmoothScroll>
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
