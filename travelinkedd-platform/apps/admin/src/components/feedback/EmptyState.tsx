import React from 'react';
import { Inbox } from 'lucide-react';
import { ATMButton } from '@/components/atoms/ATMButton';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="bg-surface border border-line rounded-lg p-8 sm:p-10 text-center flex flex-col items-center gap-3">
    <div className="h-10 w-10 rounded-lg bg-ivory border border-line text-muted flex items-center justify-center">
      <Inbox className="h-5 w-5" />
    </div>
    <h3 className="text-sm sm:text-base font-semibold text-ink">{title}</h3>
    <p className="text-sm text-muted max-w-md">{description}</p>
    {actionLabel && onAction && (
      <ATMButton onClick={onAction} size="sm" className="mt-1">
        {actionLabel}
      </ATMButton>
    )}
  </div>
);
