import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'light';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  className?: string;
  children: React.ReactNode;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'btn-sheen bg-gradient-to-r from-[#BE5224] to-[#D46233] text-white hover:from-[#9E421B] hover:to-[#BE5224] border border-[#BE5224] hover:border-[#9E421B] shadow-md shadow-[#BE5224]/25 hover:shadow-lg hover:shadow-[#BE5224]/35',
  secondary:
    'bg-[#0C1512] text-white hover:bg-[#16241F] border border-[#0C1512] shadow-md shadow-[#0C1512]/15 hover:shadow-lg',
  outline:
    'bg-white/70 text-[#121A17] border border-[#121A17]/20 hover:border-[#BE5224] hover:text-[#BE5224] hover:bg-white',
  ghost:
    'bg-transparent text-[#121A17] hover:bg-[#121A17]/6 border border-transparent',
  light:
    'bg-white text-[#121A17] hover:bg-[#F4F0E8] border border-white shadow-sm hover:shadow-md',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'min-h-[40px] px-5 py-2 text-[11px] tracking-[0.12em] uppercase rounded-full',
  md: 'min-h-[44px] px-6 py-2.5 text-[11px] tracking-[0.13em] uppercase rounded-full',
  lg: 'min-h-[48px] px-7 py-3 text-xs tracking-[0.13em] uppercase rounded-full',
};

export function Button({
  variant = 'primary',
  size = 'md',
  href,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BE5224] disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
    variantClasses[variant],
    sizeClasses[size],
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
