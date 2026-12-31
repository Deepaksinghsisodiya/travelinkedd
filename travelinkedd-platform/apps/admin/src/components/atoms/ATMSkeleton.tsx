import React from 'react';
import { cn } from '@/utils/cn';

export const ATMSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse rounded-lg bg-line/70', className)} />
);
