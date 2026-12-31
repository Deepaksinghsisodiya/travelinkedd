'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, Clock, Compass, Gauge, Home, MapPin, Mountain, Sun } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { ParallaxImage } from '@/components/animations/ParallaxImage';
import { TextReveal } from '@/components/animations/TextReveal';

interface ExpeditionDetailHeroProps {
  title: string;
  subtitle: string;
  heroImage: string;
  category: string;
  country: string;
  availabilityNote?: string;
  duration: string;
  distance?: string;
  difficulty: string;
  destination: string;
  maxAltitude?: string;
  weather?: string;
}

export function ExpeditionDetailHero({
  title,
  subtitle,
  heroImage,
  category,
  country,
  availabilityNote,
  duration,
  distance,
  difficulty,
  destination,
  maxAltitude,
  weather,
}: ExpeditionDetailHeroProps) {
  const specs = [
    { icon: Clock, label: 'Duration', value: duration },
    distance ? { icon: Compass, label: 'Distance', value: distance } : null,
    { icon: Gauge, label: 'Difficulty', value: difficulty },
    { icon: MapPin, label: 'Destination', value: destination },
    maxAltitude ? { icon: Mountain, label: 'Max Altitude', value: maxAltitude } : null,
    weather ? { icon: Sun, label: 'Weather', value: weather } : null,
  ].filter(Boolean) as { icon: React.ComponentType<{ className?: string }>; label: string; value: string }[];

  return (
    <>
      <section className="relative min-h-[40svh] sm:min-h-[50svh] lg:min-h-[58vh] flex items-end pt-24 sm:pt-28 md:pt-36 lg:pt-40 pb-8 sm:pb-12 lg:pb-14 bg-[#08100D] text-white overflow-hidden">
        <ParallaxImage
          src={heroImage}
          alt={title}
          priority
          sizes="100vw"
          strength={8}
          className="absolute inset-0 w-full h-full"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-topo-dark opacity-70 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08100D] via-[#08100D]/48 to-black/22 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08100D]/68 via-transparent to-transparent pointer-events-none" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_55%_65%_at_84%_28%,rgba(190,82,36,0.18),transparent_65%)] pointer-events-none"
        />

        <Container className="relative z-10">
          <motion.nav
            aria-label="Breadcrumb"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4"
          >
            <ol className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/14 px-3.5 py-1.5 text-[11px] font-medium text-white/80 shadow-[0_8px_22px_-10px_rgba(0,0,0,0.5)]">
              <li className="inline-flex items-center gap-1.5">
                <Home className="h-3 w-3 text-[#D6A24C] shrink-0" />
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3 w-3 text-white/45 shrink-0" />
                <Link href="/expeditions" className="hover:text-white transition-colors">
                  Expeditions
                </Link>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3 w-3 text-white/45 shrink-0" />
                <span className="text-[#E8BE72] font-semibold break-words">{title}</span>
              </li>
            </ol>
          </motion.nav>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-2 mb-4"
          >
            <span className="bg-[#BE5224] text-white rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase shadow-sm">
              {category}
            </span>
            <span className="bg-white/15 backdrop-blur-xs border border-white/20 text-white rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase">
              {country}
            </span>
            {availabilityNote && (
              <span className="bg-[#D6A24C] text-[#08100D] rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase">
                {availabilityNote}
              </span>
            )}
          </motion.div>

          <TextReveal
            as="h1"
            text={title}
            triggerOnMount
            delay={0.08}
            className="font-display text-2xl min-[375px]:text-3xl sm:text-5xl lg:text-6xl font-semibold max-w-4xl leading-[1.08] sm:leading-[1.05] text-white"
          />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3.5 sm:mt-4 pl-4 border-l-2 border-[#BE5224]/85 text-sm sm:text-lg text-[#EAE5DB]/88 max-w-2xl leading-relaxed break-words"
          >
            {subtitle}
          </motion.p>
        </Container>

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233] pointer-events-none"
        />
      </section>

      {/* Animated Key Specs Strip */}
      <section className="bg-[#0C1512] bg-topo-dark text-white border-b border-white/15">
        <Container className="py-4 sm:py-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 lg:gap-0 lg:divide-x lg:divide-white/10 text-xs">
          {specs.map((spec, idx) => {
            const Icon = spec.icon;
            return (
              <motion.div
                key={spec.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.14 + idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="min-w-0 lg:px-5 lg:first:pl-0 lg:last:pr-0"
              >
                <p className="text-[#D6A24C] uppercase tracking-[0.14em] flex items-center gap-1.5 text-[10px] font-semibold">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="break-words leading-snug">{spec.label}</span>
                </p>
                <p className="mt-1 font-medium text-xs sm:text-sm text-white/95 break-words leading-snug">
                  {spec.value}
                </p>
              </motion.div>
            );
          })}
        </Container>
      </section>
    </>
  );
}
