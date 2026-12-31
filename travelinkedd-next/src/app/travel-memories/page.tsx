import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { Button } from '@/components/atoms/Button';
import { getLiveTestimonials } from '@/lib/live-catalog';
import { testimonials as defaultTestimonials } from '@/data/testimonials';

export const metadata: Metadata = {
  title: 'Travel Memories',
  description:
    'Inspiring stories, past expedition memories, and real traveller experiences at Travelinkedd.',
};

const pastExpeditions = [
  { title: '11 Days Upper Mustang SUV Trip, Nepal', image: '/images/expeditions/upper-mustang.jpg' },
  { title: 'IMOK Pajero Group Tour', image: '/images/gallery/exp-1.webp' },
  { title: 'Manang SUV Self-Drive Tour', image: '/images/expeditions/manang.jpg' },
  { title: 'Kashmir SUV Self-Drive Tour', image: '/images/gallery/exp-2.webp' },
  { title: 'Ranthambore Safari Tour', image: '/images/expeditions/rajasthan.jpg' },
  { title: 'Lower Mustang, Muktinath Tour', image: '/images/gallery/muktinath-peaks.png' },
  { title: 'Himachal SUV Self-Drive Tour', image: '/images/gallery/exp-5.webp' },
  { title: 'Ladakh SUV Self-Drive Tour', image: '/images/expeditions/pangong.jpg' },
];

async function LiveTravelMemoriesVoices() {
  const testimonials = await getLiveTestimonials();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {testimonials.map((t) => (
        <div key={t.id} className="bg-[#1B2E23] border border-white/10 p-6 space-y-4">
          <p className="font-editorial italic text-lg text-[#F8F6F1]/90 leading-relaxed">
            “{t.quote}”
          </p>
          <p className="text-xs font-semibold tracking-wider uppercase text-[#D9922B]">
            — {t.name}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function TravelMemoriesPage() {
  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1] space-y-20">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Travelinkedd Expeditions"
          title="Inspiring Stories & Travel Memories"
          description="On our tours, we ensure that you enjoy every stage of the journey and love to cherish and relive the moments again and again."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pastExpeditions.map((item) => (
            <div key={item.title} className="group bg-white border border-[#DDD6C9] overflow-hidden">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#14241B]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h2 className="font-display text-sm font-medium text-[#141714]">{item.title}</h2>
              </div>
            </div>
          ))}
        </div>
      </Container>

      <section className="bg-[#14241B] text-[#F8F6F1] py-16">
        <Container className="space-y-10">
          <SectionHeading
            light
            eyebrow="Traveller Stories"
            title="Voices From Our Past Convoys"
          />
          <Suspense
            fallback={
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {defaultTestimonials.map((t) => (
                  <div key={t.id} className="bg-[#1B2E23] border border-white/10 p-6 space-y-4">
                    <p className="font-editorial italic text-lg text-[#F8F6F1]/90 leading-relaxed">
                      “{t.quote}”
                    </p>
                    <p className="text-xs font-semibold tracking-wider uppercase text-[#D9922B]">
                      — {t.name}
                    </p>
                  </div>
                ))}
              </div>
            }
          >
            <LiveTravelMemoriesVoices />
          </Suspense>
          <div className="pt-2">
            <Button href="/expeditions" variant="primary">
              Join Our Next Expedition
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
}
