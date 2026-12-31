import React from 'react';
import { cn } from '@/utils/cn';

export interface ATMTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  touched?: boolean;
  requiredMark?: boolean;
}

export const ATMTextarea: React.FC<ATMTextareaProps> = ({
  label,
  error,
  touched,
  requiredMark,
  className,
  id,
  name,
  rows = 3,
  ...props
}) => {
  const fieldId = id || name;
  const showError = Boolean(touched && error);

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block text-xs font-medium text-ink">
          {label}
          {requiredMark && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        className={cn(
          'w-full rounded-lg border bg-surface p-3 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary',
          showError ? 'border-danger' : 'border-line',
          className
        )}
        {...props}
      />
      {showError && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
};
