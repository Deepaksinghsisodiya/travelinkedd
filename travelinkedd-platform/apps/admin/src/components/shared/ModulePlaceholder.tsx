import React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/feedback/EmptyState';

interface ModulePlaceholderProps {
  title: string;
  subtitle: string;
  phaseNote: string;
}

export const ModulePlaceholder: React.FC<ModulePlaceholderProps> = ({
  title,
  subtitle,
  phaseNote,
}) => (
  <div>
    <PageHeader title={title} subtitle={subtitle} />
    <EmptyState title={`${title} Ready for Integration`} description={phaseNote} />
  </div>
);
