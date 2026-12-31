import React from 'react';
import { cn } from '@/utils/cn';

export interface ATMBadgeProps {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'accent';
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

const badgeStyles: Record<NonNullable<ATMBadgeProps['variant']>, string> = {
  default: 'bg-[#EAE3D6]/75 text-[#3B3A35] border-[#D8CEC0]',
  primary: 'bg-primary/10 text-primary border-primary/20',
  success: 'bg-success/10 text-[#116440] border-success/25',
  warning: 'bg-[#D6A24C]/15 text-[#8A5D14] border-[#D6A24C]/35',
  danger: 'bg-danger/10 text-[#A82C2C] border-danger/25',
  info: 'bg-info/10 text-[#1E5349] border-info/25',
  accent: 'bg-accent/10 text-[#9E3F18] border-accent/25',
};

const dotColors: Record<NonNullable<ATMBadgeProps['variant']>, string> = {
  default: 'bg-muted',
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-[#D6A24C]',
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
