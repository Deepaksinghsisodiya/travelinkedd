import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export interface ATMSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  badge?: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
  className?: string;
  id?: string;
}

export const ATMSwitch: React.FC<ATMSwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  badge,
  disabled = false,
  danger = false,
  className,
  id,
}) => {
  const generatedId = React.useId();
  const controlId = id || generatedId;

  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-3 transition-all duration-200 hover:border-accent/35',
        checked && !danger && 'border-primary/30 bg-primary/[0.03] shadow-[0_4px_14px_-8px_rgba(23,66,51,0.22)]',
        checked && danger && 'border-danger/40 bg-danger/[0.04] shadow-[0_4px_14px_-8px_rgba(201,62,62,0.25)]',
        disabled && 'opacity-60',
        className
      )}
    >
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={controlId}
            className={cn(
              'text-sm font-medium text-ink select-none',
              !disabled && 'cursor-pointer'
            )}
          >
            {label}
          </label>
          {badge}
        </div>
        {description && <p className="text-xs text-muted leading-relaxed">{description}</p>}
      </div>
      <button
        id={controlId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 mt-0.5',
          checked
            ? danger
              ? 'justify-end bg-gradient-to-r from-[#C93E3E] to-[#DC4C4C] shadow-sm shadow-red-900/25'
              : 'justify-end bg-gradient-to-r from-[#BE5224] to-[#D46233] shadow-sm shadow-[#BE5224]/35'
            : 'justify-start bg-[#DDD5C9]',
          disabled && 'cursor-not-allowed'
        )}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 520, damping: 32 }}
          aria-hidden="true"
          className="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm"
        />
      </button>
    </div>
  );
};
