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
    'bg-primary text-white shadow-xs hover:bg-primary-deep focus-visible:ring-primary',
  secondary:
    'bg-ivory text-ink border border-line hover:bg-line/60 hover:border-ink/20 focus-visible:ring-primary',
  accent:
    'bg-accent text-white shadow-xs hover:brightness-95 focus-visible:ring-accent',
  outline:
    'bg-surface text-ink border border-line shadow-2xs hover:border-primary/60 hover:text-primary hover:bg-primary/[0.02]',
  danger:
    'bg-danger text-white shadow-xs hover:brightness-95 focus-visible:ring-danger',
  ghost:
    'bg-transparent text-muted hover:text-ink hover:bg-ivory',
};

const sizeStyles: Record<NonNullable<ATMButtonProps['size']>, string> = {
  sm: 'h-8 px-3 text-xs rounded-md',
  md: 'h-9 px-3.5 text-sm rounded-lg',
  lg: 'h-10 px-4 text-sm rounded-lg',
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
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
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
