import React from 'react';
import { cn } from '@/utils/cn';

export interface ATMInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const ATMInput = React.forwardRef<HTMLInputElement, ATMInputProps>(
  ({ className, hasError, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'w-full h-10 rounded-xl border bg-surface px-3.5 text-sm text-ink placeholder:text-muted/65 transition-all focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-ivory disabled:cursor-not-allowed',
        hasError ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-line hover:border-ink/25',
        className
      )}
      {...props}
    />
  )
);
ATMInput.displayName = 'ATMInput';
