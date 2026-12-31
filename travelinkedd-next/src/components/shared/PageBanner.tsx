'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { TextReveal } from '@/components/animations/TextReveal';
import { isDynamicMediaUrl } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageBannerProps {
  image: string;
  imageAlt: string;
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs: BreadcrumbItem[];
  badge?: string;
  actions?: React.ReactNode;
}

export function PageBanner({
  image,
  imageAlt,
  eyebrow,
  title,
  description,
  breadcrumbs,
  badge,
  actions,
}: PageBannerProps) {
  const bannerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start start', 'end start'],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);

  return (
    <section
      ref={bannerRef}
      className="relative overflow-hidden bg-[#0B1713] bg-film-grain text-white pt-20 sm:pt-24 md:pt-30 pb-7 sm:pb-10 lg:pb-12"
    >
      <motion.div
        style={{ y: imgY }}
        initial={{ scale: 1.07 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 will-change-transform"
      >
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          unoptimized={isDynamicMediaUrl(image)}
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/92 via-[#08100D]/64 to-[#08100D]/38 pointer-events-none" />

      <Container className="relative z-10">
        <motion.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-3.5 sm:mb-4"
        >
          <ol className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-white/75">
            {breadcrumbs.map((crumb, idx) => (
              <li key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 && <ChevronRight className="h-3 w-3 text-white/45 shrink-0" />}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-white transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-[#D6A24C]">{crumb.label}</span>
                )}
              </li>
            ))}
          </ol>
        </motion.nav>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-8">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-2.5 mb-2.5"
            >
              {eyebrow && (
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D6A24C]">
                  {eyebrow}
                </p>
              )}
              {badge && (
                <span className="rounded-full bg-white/15 border border-white/25 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                  {badge}
                </span>
              )}
            </motion.div>
            <TextReveal
              as="h1"
              text={title}
              triggerOnMount
              delay={0.1}
              className="font-display text-2xl min-[375px]:text-[28px] sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.1] text-white"
            />
            {description && (
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mt-3 text-sm sm:text-base text-white/84 max-w-2xl leading-relaxed"
              >
                {description}
              </motion.p>
            )}
          </div>

          {actions && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3 shrink-0"
            >
              {actions}
            </motion.div>
          )}
        </div>
      </Container>
    </section>
  );
}
