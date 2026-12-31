'use client';

import React from 'react';
import { motion } from 'framer-motion';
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
  const words = text.trim().split(/\s+/).filter(Boolean);
  const Tag = as;

  return (
    <Tag aria-label={text} className={cn(className)}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-top mr-[0.26em] last:mr-0 pb-[0.06em] -mb-[0.06em]"
        >
          {triggerOnMount ? (
            <motion.span
              className="inline-block"
              initial={{ y: '108%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: 0.62,
                delay: delay + idx * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          ) : (
            <motion.span
              className="inline-block"
              initial={{ y: '108%', opacity: 0 }}
              whileInView={{ y: '0%', opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.62,
                delay: delay + idx * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          )}
        </span>
      ))}
    </Tag>
  );
}
