'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronRight, Compass, Home } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { TextReveal } from '@/components/animations/TextReveal';
import { cn, isDynamicMediaUrl } from '@/lib/utils';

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
  imagePosition?: string;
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
  imagePosition = 'object-[50%_28%]',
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
      className="relative overflow-hidden bg-[#08100D] bg-film-grain text-white pt-22 sm:pt-28 md:pt-36 lg:pt-40 pb-8 sm:pb-12 lg:pb-14"
    >
      <motion.div
        style={{ y: imgY }}
        initial={{ scale: 1.07 }}
        animate={{ scale: 1.01 }}
        transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 will-change-transform"
      >
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          unoptimized={isDynamicMediaUrl(image)}
          sizes="100vw"
          className={cn('object-cover opacity-55 md:opacity-28', imagePosition)}
        />
      </motion.div>

      <div aria-hidden="true" className="absolute inset-0 bg-topo-dark opacity-90 pointer-events-none" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#08100D]/96 via-[#0C1512]/76 to-[#08100D]/44 md:via-[#0C1512]/84 md:to-[#08100D]/70 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_55%_65%_at_84%_28%,rgba(190,82,36,0.18),transparent_65%)] pointer-events-none"
      />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-10 items-center">
          <div className="md:col-span-7 min-w-0">
            <motion.nav
              aria-label="Breadcrumb"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <ol className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/14 px-3.5 py-1.5 text-[11px] font-medium text-white/80 shadow-[0_8px_22px_-10px_rgba(0,0,0,0.5)]">
                {breadcrumbs.map((crumb, idx) => (
                  <li key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                    {idx > 0 && <ChevronRight className="h-3 w-3 text-white/45 shrink-0" />}
                    {idx === 0 && <Home className="h-3 w-3 text-[#D6A24C] shrink-0" />}
                    {crumb.href ? (
                      <Link href={crumb.href} className="hover:text-white transition-colors">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-[#E8BE72] font-semibold break-words">{crumb.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </motion.nav>

            {(eyebrow || badge) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap items-center gap-2.5 mt-4 mb-3"
              >
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="origin-left h-[2px] w-7 rounded-full bg-gradient-to-r from-[#BE5224] to-[#D6A24C] shrink-0"
                />
                {eyebrow && (
                  <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E4B86A] break-words leading-snug">
                    {eyebrow}
                  </p>
                )}
                {badge && (
                  <span className="rounded-full bg-[#BE5224]/24 border border-[#BE5224]/45 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F9DFC9]">
                    {badge}
                  </span>
                )}
              </motion.div>
            )}

            <TextReveal
              as="h1"
              text={title}
              triggerOnMount
              delay={0.1}
              className="font-display text-[26px] min-[375px]:text-[30px] sm:text-4xl lg:text-[44px] xl:text-[48px] font-semibold tracking-[-0.02em] leading-[1.08] text-[#FBF9F4] break-words"
            />

            {description && (
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4 pl-4 border-l-2 border-[#BE5224]/85 text-sm sm:text-[15.5px] lg:text-base text-[#EAE5DB]/88 max-w-xl leading-relaxed break-words"
              >
                {description}
              </motion.p>
            )}

            {actions && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3"
              >
                {actions}
              </motion.div>
            )}
          </div>

          <div className="md:col-span-5 mt-1 md:mt-0">
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.72, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="relative p-2"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 translate-x-1.5 translate-y-1.5 rounded-2xl border border-[#D6A24C]/25 bg-[#D6A24C]/[0.05]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-[#D6A24C]/60 rounded-tl-md"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#D6A24C]/60 rounded-br-md"
              />

              <div className="group relative aspect-[16/9] md:aspect-[16/10.5] rounded-2xl overflow-hidden border border-white/18 bg-[#0C1512] shadow-[0_28px_60px_-20px_rgba(0,0,0,0.78)] ring-1 ring-white/10">
                <Image
                  src={image}
                  alt={imageAlt}
                  fill
                  priority
                  unoptimized={isDynamicMediaUrl(image)}
                  sizes="(max-width: 1024px) 42vw, 520px"
                  className={cn(
                    'object-cover transition-transform duration-700 ease-out group-hover:scale-105',
                    imagePosition
                  )}
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#08100D]/80 via-[#08100D]/25 to-transparent pointer-events-none" />
                <div className="absolute inset-x-3 bottom-3 rounded-xl bg-[#08100D]/72 backdrop-blur-md border border-white/14 px-3.5 py-2 flex items-center justify-between gap-2.5">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D6A24C] shrink-0" />
                    <span className="text-[11px] font-medium text-white/92 leading-snug break-words">
                      {imageAlt}
                    </span>
                  </span>
                  <Compass className="h-3.5 w-3.5 text-[#D6A24C] shrink-0" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </Container>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233] pointer-events-none"
      />
    </section>
  );
}
