import React from 'react';
import { cn } from '@/utils/cn';

export interface ATMRadioOption {
  label: string;
  value: string;
}

export interface ATMRadioProps {
  name: string;
  label?: string;
  options: ATMRadioOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const ATMRadio: React.FC<ATMRadioProps> = ({
  name,
  label,
  options,
  value,
  onChange,
  className,
}) => (
  <fieldset className={cn('space-y-2', className)}>
    {label && <legend className="text-xs font-medium text-ink">{label}</legend>}
    <div className="flex flex-wrap gap-4">
      {options.map((opt) => (
        <label key={opt.value} className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
            className="h-4 w-4 text-primary border-line focus:ring-primary"
          />
          {opt.label}
        </label>
      ))}
    </div>
  </fieldset>
);
