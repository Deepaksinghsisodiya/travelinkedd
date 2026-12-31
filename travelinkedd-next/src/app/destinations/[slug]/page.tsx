import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Check, Calendar } from 'lucide-react';
import { destinations } from '@/data/destinations';
import { getLiveDestinationBySlug, getLiveExpeditions } from '@/lib/live-catalog';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { PageBanner } from '@/components/shared/PageBanner';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { ExpeditionCard } from '@/components/molecules/ExpeditionCard';
import { Button } from '@/components/atoms/Button';

export function generateStaticParams() {
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dest = destinations.find((d) => d.slug === slug);
  if (!dest) return { title: 'Destination Not Found' };
  return {
    title: dest.name,
    description: dest.description,
    openGraph: { images: [{ url: dest.heroImage }] },
  };
}

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F0E8] pt-20 md:pt-28 lg:pt-30" />}>
      <DestinationDetailContent params={params} />
    </Suspense>
  );
}

async function DestinationDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [dest, liveExpeditions] = await Promise.all([
    getLiveDestinationBySlug(slug),
    getLiveExpeditions(),
  ]);
  if (!dest) notFound();

  const relatedExps = liveExpeditions.filter(
    (e) =>
      dest.relatedExpeditionSlugs.includes(e.slug) ||
      e.destination.toLowerCase() === dest.name.toLowerCase()
  );

  return (
    <div className="bg-[#F4F0E8] bg-topo-light pb-8 sm:pb-12 lg:pb-16">
      <PageBanner
        image={dest.heroImage}
        imageAlt={dest.name}
        eyebrow={`${dest.region} • ${dest.country}`}
        title={dest.name}
        description={dest.tagline}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Destinations', href: '/destinations' },
          { label: dest.name },
        ]}
      />

      <Container className="pt-6 sm:pt-10 lg:pt-12 space-y-8 sm:space-y-10 lg:space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-start">
          <Reveal className="lg:col-span-7 space-y-5">
            <div className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_30px_-16px_rgba(14,28,23,0.12)]">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
              />
              <div className="p-5 sm:p-8 space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="h-[2px] w-7 rounded-full bg-gradient-to-r from-[#BE5224] to-[#D6A24C] shrink-0" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BE5224]">
                    {dest.region} • {dest.country}
                  </p>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17]">Overview</h2>
                <p className="text-base text-[#525E58] leading-relaxed">{dest.description}</p>
              </div>
            </div>
            <div className="bg-white border border-[#E2DAD0] border-l-4 border-l-[#BE5224] rounded-2xl p-5 sm:p-6 space-y-2 shadow-[0_10px_24px_-16px_rgba(14,28,23,0.12)]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#BE5224] flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Best Season
              </p>
              <p className="text-sm font-medium text-[#121A17] leading-relaxed">{dest.bestSeason}</p>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:sticky lg:top-32">
            <div className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_30px_-16px_rgba(14,28,23,0.12)]">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
              />
              <div className="p-6 sm:p-7 space-y-4">
                <h3 className="font-display text-2xl font-semibold text-[#121A17]">Destination Highlights</h3>
                <ul className="space-y-3 text-sm text-[#525E58]">
                  {dest.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <span className="h-5 w-5 rounded-full bg-[#BE5224]/12 text-[#BE5224] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="h-3 w-3" />
                      </span>
                      <span className="leading-snug break-words">{h}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2">
                  <Button href="/contact" variant="primary" className="w-full">
                    Plan a Custom {dest.country} Trip
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {relatedExps.length > 0 && (
          <section className="space-y-8">
            <SectionHeading
              eyebrow="Curated Departures"
              title={`Expeditions in ${dest.country}`}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
              {relatedExps.map((exp) => (
                <ExpeditionCard key={exp.id} expedition={exp} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
