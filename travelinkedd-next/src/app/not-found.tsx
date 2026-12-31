import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';

export default function NotFound() {
  return (
    <section className="relative min-h-[70vh] flex items-center bg-[#0B1713] text-white pt-24 pb-14 overflow-hidden">
      <Image
        src="/images/hero/ladakh-hero.jpg"
        alt="Himalayan mountain road"
        fill
        sizes="100vw"
        className="object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#09130F] via-[#09130F]/75 to-[#09130F]/55" />

      <Container className="relative z-10 max-w-2xl text-center space-y-6">
        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E2A23B]">
          404 — Off the Trail
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
          This Route Doesn’t Exist
        </h1>
        <p className="text-sm sm:text-base text-white/80 leading-relaxed">
          The page you are looking for may have moved or is no longer active. Use the links below to head back to our active expeditions.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <Button href="/" variant="primary" className="w-full sm:w-auto">
            Back to Home
          </Button>
          <Button href="/expeditions" variant="light" className="w-full sm:w-auto">
            Explore Expeditions
          </Button>
        </div>
        <div className="pt-4 border-t border-white/15 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-white/75">
          <Link href="/upcoming-tours" className="hover:text-[#E2A23B] inline-flex items-center gap-1">
            Upcoming Tours <ArrowRight className="h-3 w-3" />
          </Link>
          <Link href="/destinations" className="hover:text-[#E2A23B] inline-flex items-center gap-1">
            Destinations <ArrowRight className="h-3 w-3" />
          </Link>
          <Link href="/contact" className="hover:text-[#E2A23B] inline-flex items-center gap-1">
            Contact Desk <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
