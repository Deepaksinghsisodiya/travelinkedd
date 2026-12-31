'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function AnimatedRule({
  dark = false,
  className,
}: {
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('relative w-full h-px overflow-hidden', className)} aria-hidden="true">
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'w-full h-full origin-left',
          dark ? 'bg-white/15' : 'bg-[#E2DAD0]'
        )}
      />
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'absolute top-0 left-0 h-px w-20 origin-left',
          dark ? 'bg-[#D6A24C]' : 'bg-[#BE5224]'
        )}
      />
    </div>
  );
}
