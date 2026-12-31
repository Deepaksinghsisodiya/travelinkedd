import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ATMInput, type ATMInputProps } from './ATMInput';

export interface ATMTextFieldProps extends ATMInputProps {
  label: string;
  error?: string;
  touched?: boolean;
  helperText?: string;
  requiredMark?: boolean;
}

export const ATMTextField: React.FC<ATMTextFieldProps> = ({
  label,
  error,
  touched,
  helperText,
  requiredMark,
  id,
  name,
  type,
  className,
  ...props
}) => {
  const fieldId = id || name;
  const showError = Boolean(touched && error);
  const isPassword = type === 'password';
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-xs font-semibold text-ink/90">
        {label}
        {requiredMark && <span className="text-danger ml-0.5">*</span>}
      </label>
      <div className="relative">
        <ATMInput
          id={fieldId}
          name={name}
          type={isPassword && revealed ? 'text' : type}
          hasError={showError}
          className={isPassword ? `pr-10 ${className ?? ''}` : className}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setRevealed((r) => !r)}
            aria-label={revealed ? 'Mask characters' : 'Reveal characters'}
            title={revealed ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-muted hover:text-ink hover:bg-ivory transition-colors"
          >
            {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {showError ? (
        <p className="text-xs font-medium text-danger">{error}</p>
      ) : (
        helperText && <p className="text-xs text-muted">{helperText}</p>
      )}
    </div>
  );
};
