'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { cn } from '@/lib/utils';

export interface SectionJumpItem {
  id: string;
  label: string;
}

export function ExpeditionSectionNav({
  sections,
  bookingHref,
  expeditionTitle,
}: {
  sections: SectionJumpItem[];
  bookingHref?: string;
  expeditionTitle?: string;
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');
  const [showQuickCta, setShowQuickCta] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowQuickCta(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (sections.length === 0) return;
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const handleJump = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="sticky top-[60px] sm:top-[64px] md:top-[72px] z-30 bg-white/94 backdrop-blur-md border-b border-[#E2DAD0]">
      <Container>
        <div className="flex items-center justify-between gap-4">
          <nav
            aria-label="Expedition sections"
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-2.5 flex-1 min-w-0"
          >
            {sections.map((section) => {
              const isActive = activeId === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => handleJump(section.id)}
                  className={cn(
                    'relative shrink-0 px-3.5 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] rounded-full transition-colors cursor-pointer whitespace-nowrap min-h-[38px]',
                    isActive
                      ? 'text-white'
                      : 'text-[#525E58] hover:text-[#121A17] hover:bg-[#F4F0E8]'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="exp-detail-tab-indicator"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#BE5224] shadow-sm shadow-[#BE5224]/25"
                    />
                  )}
                  <span className="relative z-10">{section.label}</span>
                </button>
              );
            })}
          </nav>

          <AnimatePresence>
            {showQuickCta && bookingHref && (
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="hidden lg:flex items-center gap-3 shrink-0"
              >
                {expeditionTitle && (
                  <span className="text-xs font-semibold text-[#121A17] max-w-[200px] truncate hidden xl:inline">
                    {expeditionTitle}
                  </span>
                )}
                <Link
                  href={bookingHref}
                  className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#BE5224] to-[#D46233] text-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] shadow-sm hover:shadow-md transition-all whitespace-nowrap"
                >
                  Reserve Spot
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Container>
    </div>
  );
}
