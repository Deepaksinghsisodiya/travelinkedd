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
  <div className="bg-surface border border-line rounded-2xl p-10 text-center flex flex-col items-center gap-3">
    <div className="h-12 w-12 rounded-xl bg-ivory text-primary flex items-center justify-center">
      <Inbox className="h-6 w-6" />
    </div>
    <h3 className="text-base font-semibold text-ink">{title}</h3>
    <p className="text-sm text-muted max-w-md">{description}</p>
    {actionLabel && onAction && (
      <ATMButton onClick={onAction} size="sm" className="mt-2">
        {actionLabel}
      </ATMButton>
    )}
  </div>
);
