import React from 'react';
import { cn } from '@/utils/cn';

export interface ATMCheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  description?: string;
}

export const ATMCheckbox: React.FC<ATMCheckboxProps> = ({
  label,
  description,
  className,
  id,
  name,
  ...props
}) => {
  const fieldId = id || name;
  return (
    <label htmlFor={fieldId} className={cn('flex items-start gap-2.5 cursor-pointer select-none', className)}>
      <input
        id={fieldId}
        name={name}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-line text-primary focus:ring-primary"
        {...props}
      />
      <span className="text-sm leading-tight">
        <span className="font-medium text-ink block">{label}</span>
        {description && <span className="text-xs text-muted block mt-0.5">{description}</span>}
      </span>
    </label>
  );
};
