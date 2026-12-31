import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ATMButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
}

const variantStyles: Record<NonNullable<ATMButtonProps['variant']>, string> = {
  primary:
    'bg-gradient-to-r from-[#174233] to-[#235C48] hover:from-[#0C1512] hover:to-[#174233] text-white shadow-sm shadow-emerald-950/25 hover:shadow-md hover:shadow-emerald-950/30 focus-visible:ring-primary',
  secondary:
    'bg-ivory text-ink border border-line hover:bg-[#EAE3D6] hover:border-primary/35 hover:text-primary focus-visible:ring-primary',
  accent:
    'bg-gradient-to-r from-[#BE5224] to-[#D46233] hover:from-[#9E421B] hover:to-[#BE5224] text-white shadow-sm shadow-[#BE5224]/25 hover:shadow-md hover:shadow-[#BE5224]/35 focus-visible:ring-accent',
  outline:
    'bg-surface text-ink border border-line shadow-2xs hover:border-accent/55 hover:text-accent hover:bg-accent/5',
  danger:
    'bg-gradient-to-r from-[#C93E3E] to-[#DC4C4C] hover:from-[#A82E2E] hover:to-[#C93E3E] text-white shadow-sm shadow-red-900/20 focus-visible:ring-danger',
  ghost:
    'bg-transparent text-muted hover:text-primary hover:bg-primary/5',
};

const sizeStyles: Record<NonNullable<ATMButtonProps['size']>, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg',
  md: 'h-9 px-4 text-sm rounded-xl',
  lg: 'h-10 px-5 text-sm rounded-xl',
};

export const ATMButton: React.FC<ATMButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  className,
  disabled,
  children,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 hover:-translate-y-[1px] active:scale-[0.97] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon}
      {children}
    </button>
  );
};
