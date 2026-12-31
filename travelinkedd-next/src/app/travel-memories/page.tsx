import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/atoms/Container';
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
      {section.items.map((item) => (
        <div
          key={item.title}
          className="group bg-white border border-[#E2DAD0] hover:border-[#BE5224]/45 rounded-2xl overflow-hidden shadow-[0_8px_24px_-14px_rgba(14,28,23,0.12)] hover:shadow-[0_18px_36px_-14px_rgba(14,28,23,0.2)] hover:-translate-y-1 transition-all duration-300"
        >
          <div className="relative aspect-[4/3] overflow-hidden bg-[#0C1512]">
            <Image
              src={item.image}
              alt={item.title}
              fill
              unoptimized={isDynamicMediaUrl(item.image)}
              sizes="(max-width: 480px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <div className="p-4">
            <h2 className="font-display text-base font-semibold text-[#121A17] leading-snug">
              {item.title}
            </h2>
          </div>
        </div>
      ))}
    </div>
  );
}

async function LiveTravelMemoriesVoices() {
  const testimonials = await getLiveTestimonials();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
      {testimonials.map((t) => (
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

      <section className="py-8 sm:py-12 lg:py-14">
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

      <section className="bg-[#0C1512] text-white py-9 sm:py-12 lg:py-14">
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
