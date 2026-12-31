import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Check, Calendar } from 'lucide-react';
import { destinations } from '@/data/destinations';
import { getLiveDestinations, getLiveExpeditions } from '@/lib/live-catalog';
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
    <Suspense fallback={<div className="min-h-screen bg-[#F8F6F1] pt-36" />}>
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
  const [liveDestinations, liveExpeditions] = await Promise.all([
    getLiveDestinations(),
    getLiveExpeditions(),
  ]);
  const dest = liveDestinations.find((d) => d.slug === slug);
  if (!dest) notFound();

  const relatedExps = liveExpeditions.filter((e) => dest.relatedExpeditionSlugs.includes(e.slug));

  return (
    <div className="bg-[#F8F6F1] pb-24">
      <section className="relative min-h-[55vh] flex items-end pt-36 pb-14 bg-[#111315] text-white overflow-hidden">
        <Image
          src={dest.heroImage}
          alt={dest.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111315] via-[#111315]/50 to-black/30" />
        <Container className="relative z-10">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#D9922B] mb-3">
            {dest.region} • {dest.country}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium max-w-3xl">{dest.name}</h1>
          <p className="mt-3 text-base sm:text-lg text-white/80 max-w-2xl">{dest.tagline}</p>
        </Container>
      </section>

      <Container className="pt-14 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-medium">Overview</h2>
            <p className="text-base text-[#525852] leading-relaxed">{dest.description}</p>
            <div className="bg-white border border-[#DDD6C9] p-6 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C85A28] flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Best Season
              </p>
              <p className="text-sm text-[#141714]">{dest.bestSeason}</p>
            </div>
          </div>
          <div className="lg:col-span-5 bg-white border border-[#DDD6C9] p-7 space-y-4">
            <h3 className="font-display text-xl font-medium">Destination Highlights</h3>
            <ul className="space-y-3 text-sm text-[#525852]">
              {dest.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#C85A28] shrink-0 mt-0.5" />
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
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
