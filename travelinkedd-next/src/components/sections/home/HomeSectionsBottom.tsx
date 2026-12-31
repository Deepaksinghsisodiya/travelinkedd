'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ShieldCheck,
  Compass,
  SlidersHorizontal,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Quote,
  X,
} from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { Reveal } from '@/components/animations/Reveal';
import { testimonials as defaultTestimonials } from '@/data/testimonials';
import { getDefaultSiteConfig, type LiveSiteData } from '@/lib/site-defaults';
import { sanitizeCmsHtml } from '@/lib/utils';
import { InstagramIcon } from '@/components/shared/SocialIcons';
import type { Testimonial } from '@/types';

const whyIcons = [ShieldCheck, Compass, SlidersHorizontal, Sparkles];

export function HomeSectionsBottom({
  liveTestimonials,
  liveSiteData,
}: {
  liveTestimonials?: Testimonial[];
  liveSiteData?: LiveSiteData;
}) {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const site = liveSiteData ?? getDefaultSiteConfig();
  const founderPage = site.pages['founder-story'];
  const whyItems = site.whySection.items;
  const galleryImages = site.gallerySection.items.slice(0, 8);
  const associates = site.associates;

  const activeList = liveTestimonials && liveTestimonials.length > 0 ? liveTestimonials : defaultTestimonials;
  const safeIdx = testimonialIdx % activeList.length;
  const activeTestimonial = activeList[safeIdx];

  return (
    <>
      {/* Meet Arpan Dasgupta (Real Portrait + Integrated Why Travel Pillars) */}
      <section className="py-16 lg:py-24 bg-[#0F1E26] text-white">
        <Container className="space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <Reveal className="lg:col-span-5">
              <div className="relative aspect-[4/4.3] rounded-3xl overflow-hidden shadow-2xl border border-white/10 max-w-md mx-auto lg:mx-0">
                <Image
                  src={site.brand.founder.image}
                  alt={`${site.brand.founder.name} (${site.brand.founder.alias}) — ${site.brand.founder.title}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top"
                />
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-7 space-y-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#E5A13B]">
                {site.brand.founder.title}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">
                Meet {site.brand.founder.name} ({site.brand.founder.alias})
              </h2>
              {founderPage?.bodyHtml ? (
                <div
                  className="text-base text-white/85 leading-relaxed [&_p]:mb-4"
                  dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(founderPage.bodyHtml) }}
                />
              ) : (
                <>
                  <p className="text-base text-white/85 leading-relaxed">
                    My name is Arpan Dasgupta, popularly known as ADG, an avid motorcycle rider and 4×4 SUVs driving enthusiast.
                  </p>
                  <p className="text-base text-white/80 leading-relaxed">
                    After 22 years in the corporate world, I embraced my passion for motorcycle riding and 4×4 SUVs by founding Travelinkedd. This shift transformed my life, combining my love for tough terrains and the thrill of exploration.
                  </p>
                  <p className="text-base text-white/80 leading-relaxed">
                    My journey into travel began with an academic interest in geography and evolved through my education in Tourism and Travel Management. This lifelong passion encourages others to travel, open new realms, and find themselves in the process.
                  </p>
                </>
              )}
              <div className="pt-2">
                <Button href="/about/founder" variant="primary">
                  Discover More
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Reveal>
          </div>

          {/* 4 Travelinkedd Specials Cards */}
          <div className="pt-12 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyItems.map((item, idx) => {
              const Icon = whyIcons[idx % whyIcons.length];
              return (
                <div
                  key={item.title}
                  className="bg-white/6 border border-white/10 rounded-2xl p-6 space-y-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-[#D47422] text-white flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-white">{item.title}</h3>
                  <p className="text-sm text-white/75 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Travel Memories Uniform Bento Gallery */}
      <section className="py-16 lg:py-24 bg-[#FAF7F2]">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D47422]">
                {site.gallerySection.eyebrow}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#121A1F] mt-1">
                {site.gallerySection.title}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href="/travel-memories" variant="outline" size="sm">
                Travel Memories
              </Button>
              <a
                href={site.brand.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white border border-black/15 px-5 py-2.5 text-xs font-semibold text-[#121A1F] hover:border-[#D47422] hover:text-[#D47422] transition-colors"
              >
                <InstagramIcon className="h-4 w-4" />
                @travelinkedd
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {galleryImages.map((img) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setLightboxImage(img.src)}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#0F1E26] group cursor-pointer shadow-sm"
              >
                <Image
                  src={img.src}
                  alt={img.caption}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </Container>
      </section>

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            aria-label="Close lightbox"
            onClick={() => setLightboxImage(null)}
            className="absolute top-6 right-6 rounded-full bg-white/10 text-white hover:bg-[#D47422] p-2.5 cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="relative max-w-4xl w-full max-h-[85vh] aspect-[4/3]">
            <Image
              src={lightboxImage}
              alt="Expedition gallery preview"
              fill
              className="object-contain"
            />
          </div>
        </div>
      )}

      {/* Atmospheric Full-Bleed Testimonials Spotlight */}
      <section className="relative py-20 lg:py-28 bg-[#0B141A] text-white overflow-hidden">
        <Image
          src="/images/expeditions/pangong.jpg"
          alt="Pangong Tso Expedition Backdrop"
          fill
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-[#0B141A]/75" />

        <Container className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#E5A13B]">
              Testimonials
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold">
              What Our Travellers Say
            </h2>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-8 sm:p-12 space-y-6">
            <Quote className="h-8 w-8 text-[#E5A13B] mx-auto" />
            <p className="text-lg sm:text-2xl font-medium text-white leading-relaxed">
              “{activeTestimonial.quote}”
            </p>
            <div>
              <p className="font-display text-base font-semibold text-[#E5A13B]">
                {activeTestimonial.name}
              </p>
              {activeTestimonial.trip && (
                <p className="text-xs text-white/75 mt-0.5">{activeTestimonial.trip}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() =>
                setTestimonialIdx((i) => (i - 1 + activeList.length) % activeList.length)
              }
              aria-label="Previous testimonial"
              className="p-3 rounded-full bg-white/10 hover:bg-[#D47422] text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-2">
              {activeList.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTestimonialIdx(i)}
                  aria-label={`View testimonial ${i + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === safeIdx ? 'w-7 bg-[#D47422]' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setTestimonialIdx((i) => (i + 1) % activeList.length)}
              aria-label="Next testimonial"
              className="p-3 rounded-full bg-white/10 hover:bg-[#D47422] text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </Container>
      </section>

      {/* Our International Associates (Balanced Centered Wrap — Zero Orphan Slot) */}
      <section className="py-16 lg:py-24 bg-white">
        <Container className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D47422]">
                Global Network
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#121A1F] mt-1">
                Our International Associates
              </h2>
            </div>
            <Link
              href="/contact"
              className="text-xs font-semibold text-[#D47422] hover:underline inline-flex items-center gap-1"
            >
              Contact Regional Desk <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-5">
            {associates.map((person) => (
              <div
                key={person.id}
                className="w-full sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)] bg-[#FAF7F2] rounded-2xl p-5 flex items-center gap-4 border border-black/6"
              >
                <div className="relative w-14 h-14 rounded-full shrink-0 overflow-hidden bg-[#0F1E26] border-2 border-white shadow-sm">
                  {person.image ? (
                    <Image
                      src={person.image}
                      alt={person.name}
                      fill
                      sizes="56px"
                      className="object-cover object-top"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-white">
                      {person.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-semibold text-[#121A1F] truncate">
                    {person.name}
                  </h3>
                  <p className="text-xs text-[#D47422] font-medium">
                    {person.city}, {person.country}
                  </p>
                  <p className="text-xs text-[#4C5B63] mt-0.5">{person.phone}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
