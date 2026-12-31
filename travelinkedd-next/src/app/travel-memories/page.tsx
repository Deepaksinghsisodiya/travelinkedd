import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Quote } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { PageBanner } from '@/components/shared/PageBanner';
import { Button } from '@/components/atoms/Button';
import { getLiveSiteConfig, getLiveTestimonials } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { isDynamicMediaUrl } from '@/lib/utils';
import { testimonials as defaultTestimonials } from '@/data/testimonials';

export const metadata: Metadata = {
  title: 'Travel Memories',
  description:
    'Inspiring stories, past expedition memories, and real traveller experiences at Travelinkedd.',
};

async function LivePastExpeditionsGrid() {
  const site = await getLiveSiteConfig();
  const section = site.travelMemoriesSection;
  return (
    <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {section.items.map((item, idx) => (
        <Reveal key={item.title} delay={Math.min(idx * 0.05, 0.25)}>
          <div className="group h-full bg-white border border-[#E2DAD0] hover:border-[#BE5224]/50 rounded-2xl overflow-hidden flex flex-col shadow-[0_10px_26px_-14px_rgba(14,28,23,0.14)] hover:shadow-[0_22px_42px_-16px_rgba(14,28,23,0.24)] hover:-translate-y-1 transition-all duration-300">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#0C1512]">
              <Image
                src={item.image}
                alt={item.title}
                fill
                unoptimized={isDynamicMediaUrl(item.image)}
                sizes="(max-width: 480px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#08100D]/60 to-transparent pointer-events-none" />
              <span className="absolute top-3 left-3 rounded-full bg-[#08100D]/72 backdrop-blur-md border border-white/15 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#D6A24C]">
                {String(idx + 1).padStart(2, '0')}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
              <h2 className="font-display text-base font-semibold text-[#121A17] group-hover:text-[#BE5224] transition-colors leading-snug break-words">
                {item.title}
              </h2>
              <span className="h-[2px] w-8 group-hover:w-14 rounded-full bg-[#BE5224] transition-all duration-300" />
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

async function LiveTravelMemoriesVoices() {
  const testimonials = await getLiveTestimonials();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
      {testimonials.map((t, idx) => (
        <Reveal key={t.id} delay={Math.min(idx * 0.06, 0.24)}>
          <div className="h-full bg-white/[0.04] backdrop-blur-xs border border-white/12 hover:border-[#D6A24C]/45 hover:-translate-y-1 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-300">
            <div className="space-y-4">
              <span className="h-9 w-9 rounded-full bg-[#D6A24C]/12 border border-[#D6A24C]/30 text-[#D6A24C] inline-flex items-center justify-center">
                <Quote className="h-4 w-4" />
              </span>
              <p className="font-editorial italic text-lg sm:text-xl text-[#F4F0E8]/92 leading-relaxed">
                “{t.quote}”
              </p>
            </div>
            <div className="pt-4 border-t border-white/10 flex items-center gap-2.5">
              <span className="h-[2px] w-6 rounded-full bg-[#BE5224] shrink-0" />
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[#D6A24C] break-words">
                {t.name}
              </p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export default function TravelMemoriesPage() {
  const defaults = getDefaultSiteConfig().travelMemoriesSection;
  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/expeditions/mustang-wide.jpg"
        imageAlt="Upper Mustang valley expedition memories"
        eyebrow={defaults.eyebrow}
        title={defaults.title}
        description={defaults.summary}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Travel Memories' }]}
        actions={
          <Button href="/tour-glimpses" variant="light" size="sm">
            Tour Glimpses
          </Button>
        }
      />

      <section className="section-py bg-topo-light">
        <Container>
          <Suspense
            fallback={
              <div className="p-8 bg-white border border-[#E2DAD0] rounded-2xl text-sm text-[#525E58]">
                Loading expedition memories...
              </div>
            }
          >
            <LivePastExpeditionsGrid />
          </Suspense>
        </Container>
      </section>

      <section className="bg-[#0C1512] bg-topo-dark text-white section-py border-t border-white/10">
        <Container className="space-y-6 sm:space-y-8">
          <SectionHeading
            light
            eyebrow="Traveller Stories"
            title="Voices From Our Past Convoys"
          />
          <Suspense
            fallback={
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {defaultTestimonials.map((t) => (
                  <div key={t.id} className="bg-[#08100D]/75 border border-white/12 rounded-2xl p-6 space-y-4">
                    <p className="font-editorial italic text-lg sm:text-xl text-[#F4F0E8]/90 leading-relaxed">
                      “{t.quote}”
                    </p>
                    <p className="text-[11px] font-semibold tracking-wider uppercase text-[#D6A24C]">
                      — {t.name}
                    </p>
                  </div>
                ))}
              </div>
            }
          >
            <LiveTravelMemoriesVoices />
          </Suspense>
          <div className="pt-1">
            <Button href="/expeditions" variant="primary">
              Join Our Next Expedition
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
}
