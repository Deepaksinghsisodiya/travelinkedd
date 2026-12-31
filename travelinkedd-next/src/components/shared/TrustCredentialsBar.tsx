'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Award, Compass, ShieldCheck, Star } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { getDefaultSiteConfig } from '@/lib/site-defaults';

interface TrustCredentialsBarProps {
  partnerBadge?: string;
  experienceYears?: number;
  legalName?: string;
  className?: string;
}

export function TrustCredentialsBar({
  partnerBadge,
  experienceYears,
  legalName,
  className = '',
}: TrustCredentialsBarProps) {
  const defaults = getDefaultSiteConfig().brand;
  const resolvedPartner = partnerBadge || defaults.partnerBadge;
  const resolvedYears = experienceYears ?? defaults.experienceYears;
  const resolvedLegal = legalName || defaults.legalName;

  const items = [
    {
      icon: Award,
      eyebrow: 'Authorised Tour Partner',
      content: (
        <p className="text-xs sm:text-sm font-semibold text-[#121A17] mt-0.5 leading-snug">
          {resolvedPartner.replace(/^Authorised Tour Partner of\s*/i, 'Royal Enfield ') === resolvedPartner
            ? resolvedPartner
            : 'Royal Enfield Expeditions'}
        </p>
      ),
    },
    {
      icon: Star,
      eyebrow: 'Verified Guest Reviews',
      content: (
        <div className="relative h-6 w-24 mt-0.5">
          <Image
            src="/images/trust/google-review.png"
            alt="Verified Google Reviews"
            fill
            sizes="96px"
            className="object-contain object-left"
          />
        </div>
      ),
    },
    {
      icon: Compass,
      eyebrow: 'Expedition Leadership',
      content: (
        <p className="text-xs sm:text-sm font-semibold text-[#121A17] mt-0.5 leading-snug">
          {resolvedYears}+ Years • Led by ADG
        </p>
      ),
    },
    {
      icon: ShieldCheck,
      eyebrow: 'Registered & GST Verified',
      content: (
        <p className="text-xs sm:text-sm font-semibold text-[#121A17] mt-0.5 leading-snug">
          {resolvedLegal}
        </p>
      ),
    },
  ];

  return (
    <section
      aria-label="Verified credentials"
      className={`bg-white border-b border-[#E2DAD0] ${className}`}
    >
      <Container className="py-4 sm:py-5">
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-y-3.5 sm:gap-y-5 gap-x-3 sm:gap-x-6 lg:gap-x-0 lg:divide-x divide-[#E2DAD0]">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.eyebrow}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                className="group lg:px-5 lg:first:pl-0 lg:last:pr-0 flex items-start gap-2.5 sm:gap-3 min-w-0"
              >
                <span className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[#F4F0E8] border border-[#E2DAD0] text-[#BE5224] group-hover:bg-[#BE5224] group-hover:text-white group-hover:border-[#BE5224] flex items-center justify-center shrink-0 transition-colors duration-300 mt-0.5">
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#525E58] break-words leading-snug">
                    {item.eyebrow}
                  </p>
                  {item.content}
                </div>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
