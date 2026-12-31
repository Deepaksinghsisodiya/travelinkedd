import React from 'react';
import { cn } from '@/utils/cn';

export interface ATMBadgeProps {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'accent';
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

const badgeStyles: Record<NonNullable<ATMBadgeProps['variant']>, string> = {
  default: 'bg-ivory text-ink border-line',
  primary: 'bg-primary/10 text-primary border-primary/20',
  success: 'bg-success/10 text-success border-success/20',
  warning: 'bg-warning/15 text-[#9A6700] border-warning/30',
  danger: 'bg-danger/10 text-danger border-danger/20',
  info: 'bg-info/10 text-info border-info/20',
  accent: 'bg-accent/15 text-[#9E5220] border-accent/25',
};

const dotColors: Record<NonNullable<ATMBadgeProps['variant']>, string> = {
  default: 'bg-muted',
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
  accent: 'bg-accent',
};

export const ATMBadge: React.FC<ATMBadgeProps> = ({
  variant = 'default',
  dot = false,
  children,
  className,
}) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-tight border whitespace-nowrap',
      badgeStyles[variant],
      className
    )}
  >
    {dot && <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotColors[variant])} />}
    {children}
  </span>
);
