import React from 'react';
import { cn } from '@/lib/utils';

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function Container({ children, className }: ContainerProps) {
  return (
    <div className={cn('mx-auto w-full max-w-[1360px] px-3.5 min-[375px]:px-4 sm:px-7 md:px-10 lg:px-12', className)}>
      {children}
    </div>
  );
}
