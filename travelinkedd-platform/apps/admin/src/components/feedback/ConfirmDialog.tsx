import React from 'react';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ATMButton } from '@/components/atoms/ATMButton';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  isLoading = false,
}) => (
  <ATMModal open={open} onClose={onClose} title={title} size="sm">
    <p className="text-sm text-muted leading-relaxed">{description}</p>
    <div className="mt-6 flex justify-end gap-2.5">
      <ATMButton variant="secondary" onClick={onClose} disabled={isLoading}>
        Cancel
      </ATMButton>
      <ATMButton variant="danger" onClick={onConfirm} isLoading={isLoading}>
        {confirmLabel}
      </ATMButton>
    </div>
  </ATMModal>
);
