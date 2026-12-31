'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'none';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  direction?: RevealDirection;
  scale?: number;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 26,
  direction = 'up',
  scale = 1,
}: RevealProps) {
  const offset =
    direction === 'up'
      ? { x: 0, y }
      : direction === 'down'
        ? { x: 0, y: -y }
        : direction === 'left'
          ? { x: y, y: 0 }
          : direction === 'right'
            ? { x: -y, y: 0 }
            : { x: 0, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, x: offset.x, y: offset.y, scale }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
