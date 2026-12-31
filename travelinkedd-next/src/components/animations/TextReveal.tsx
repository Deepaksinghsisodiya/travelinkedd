'use client';

import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { cn } from '@/lib/utils';

type TextRevealTag = 'h1' | 'h2' | 'h3' | 'p';

interface TextRevealProps {
  text: string;
  as?: TextRevealTag;
  className?: string;
  delay?: number;
  triggerOnMount?: boolean;
}

export function TextReveal({
  text,
  as = 'h2',
  className,
  delay = 0,
  triggerOnMount = false,
}: TextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 'some' });
  const words = text.trim().split(/\s+/).filter(Boolean);
  const Tag = as;
  const shouldShow = triggerOnMount || inView;

  return (
    <div ref={containerRef}>
      <Tag aria-label={text} className={cn(className)}>
        {words.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-top mr-[0.26em] last:mr-0 pb-[0.06em] -mb-[0.06em]"
          >
            <motion.span
              className="inline-block"
              initial={{ y: '108%', opacity: 0 }}
              animate={shouldShow ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
              transition={{
                duration: 0.62,
                delay: delay + idx * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}
