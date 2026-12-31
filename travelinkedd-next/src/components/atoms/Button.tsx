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
    'bg-[#D47422] text-white hover:bg-[#BA6117] border border-transparent shadow-sm hover:shadow-md hover:-translate-y-0.5',
  secondary:
    'bg-[#0F1E26] text-white hover:bg-[#19303D] border border-transparent shadow-sm hover:-translate-y-0.5',
  outline:
    'bg-transparent text-[#121A1F] border border-[#121A1F]/25 hover:border-[#D47422] hover:text-[#D47422]',
  ghost:
    'bg-transparent text-[#121A1F] hover:bg-black/5 border border-transparent',
  light:
    'bg-white text-[#121A1F] hover:bg-[#FAF7F2] border border-transparent shadow-sm hover:-translate-y-0.5',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-5 py-2.5 text-xs tracking-wider uppercase rounded-full',
  md: 'px-6 py-3 text-xs tracking-[0.1em] uppercase rounded-full',
  lg: 'px-7 py-3.5 text-xs sm:text-sm tracking-[0.1em] uppercase rounded-full',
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
    'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D47422] disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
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
