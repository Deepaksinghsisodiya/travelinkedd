import React from 'react';
import { cn } from '@/utils/cn';

export interface SelectOption {
  label: string;
  value: string;
}

export interface ATMSelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  touched?: boolean;
  placeholder?: string;
  requiredMark?: boolean;
}

export const ATMSelectField: React.FC<ATMSelectFieldProps> = ({
  label,
  options,
  error,
  touched,
  placeholder,
  requiredMark,
  className,
  id,
  name,
  ...props
}) => {
  const fieldId = id || name;
  const showError = Boolean(touched && error);

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block text-xs font-semibold text-ink/90">
          {label}
          {requiredMark && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <select
        id={fieldId}
        name={name}
        className={cn(
          'w-full h-9 rounded-lg border bg-surface px-3 text-sm text-ink transition-colors focus:outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary disabled:bg-ivory disabled:cursor-not-allowed',
          showError ? 'border-danger' : 'border-line hover:border-ink/30',
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {showError && <p className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
};
