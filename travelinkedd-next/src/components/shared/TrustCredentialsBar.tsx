import React from 'react';
import Image from 'next/image';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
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

  return (
    <section
      aria-label="Verified credentials"
      className={`bg-white border-b border-[#E8E2D9] ${className}`}
    >
      <Container className="py-4 sm:py-5">
        <Reveal y={16}>
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#E8E2D9]">
          <div className="pr-3 sm:px-4 lg:pl-0 pb-3 sm:pb-0 flex flex-col justify-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58]">
              Authorised Tour Partner
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#121A17] mt-0.5 leading-snug">
              {resolvedPartner.replace(/^Authorised Tour Partner of\s*/i, 'Royal Enfield ') === resolvedPartner
                ? resolvedPartner
                : 'Royal Enfield Expeditions'}
            </p>
          </div>

          <div className="pl-3 sm:px-4 pb-3 sm:pb-0 flex flex-col justify-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58] mb-1">
              Verified Guest Reviews
            </p>
            <div className="relative h-6 w-24">
              <Image
                src="/images/trust/google-review.png"
                alt="Verified Google Reviews"
                fill
                sizes="96px"
                className="object-contain object-left"
              />
            </div>
          </div>

          <div className="pr-3 sm:px-4 pt-3 sm:pt-0 lg:pt-0 flex flex-col justify-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58]">
              Expedition Leadership
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#121A17] mt-0.5 leading-snug">
              {resolvedYears}+ Years • Led by ADG
            </p>
          </div>

          <div className="pl-3 sm:px-4 lg:pr-0 pt-3 sm:pt-0 lg:pt-0 flex flex-col justify-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58]">
              Registered &amp; GST Verified
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#121A17] mt-0.5 leading-snug">
              {resolvedLegal}
            </p>
          </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
