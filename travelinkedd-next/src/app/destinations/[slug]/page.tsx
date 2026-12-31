import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Check, Calendar } from 'lucide-react';
import { destinations } from '@/data/destinations';
import { getLiveDestinationBySlug, getLiveExpeditions } from '@/lib/live-catalog';
import { isDynamicMediaUrl } from '@/lib/utils';
import { Container } from '@/components/atoms/Container';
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
    <div className="bg-[#F4F0E8] pb-8 sm:pb-12 lg:pb-16">
      <section className="relative min-h-[38vh] sm:min-h-[46vh] lg:min-h-[50vh] flex items-end pt-20 md:pt-28 lg:pt-30 pb-6 sm:pb-10 bg-[#08100D] text-white overflow-hidden">
        <Image
          src={dest.heroImage}
          alt={dest.name}
          fill
          priority
          unoptimized={isDynamicMediaUrl(dest.heroImage)}
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08100D] via-[#08100D]/55 to-black/30" />
        <Container className="relative z-10">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D6A24C] mb-3">
            {dest.region} • {dest.country}
          </p>
          <h1 className="font-display text-2xl min-[375px]:text-3xl sm:text-5xl font-semibold max-w-3xl leading-tight">{dest.name}</h1>
          <p className="mt-3 text-sm sm:text-lg text-white/85 max-w-2xl">{dest.tagline}</p>
        </Container>
      </section>

      <Container className="pt-6 sm:pt-10 lg:pt-12 space-y-8 sm:space-y-10 lg:space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17]">Overview</h2>
            <p className="text-base text-[#525E58] leading-relaxed">{dest.description}</p>
            <div className="bg-white border border-[#E2DAD0] rounded-2xl p-5 sm:p-6 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#BE5224] flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Best Season
              </p>
              <p className="text-sm text-[#121A17]">{dest.bestSeason}</p>
            </div>
          </div>
          <div className="lg:col-span-5 bg-white border border-[#E2DAD0] rounded-2xl p-6 sm:p-7 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#121A17]">Destination Highlights</h3>
            <ul className="space-y-3 text-sm text-[#525E58]">
              {dest.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#BE5224] shrink-0 mt-0.5" />
                  <span>{h}</span>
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
