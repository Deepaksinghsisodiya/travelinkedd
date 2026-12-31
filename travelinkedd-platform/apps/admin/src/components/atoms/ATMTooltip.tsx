import React from 'react';

export interface ATMTooltipProps {
  content: string;
  children: React.ReactNode;
}

export const ATMTooltip: React.FC<ATMTooltipProps> = ({ content, children }) => (
  <span className="relative group inline-flex items-center">
    {children}
    <span
      role="tooltip"
      className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2.5 py-1 rounded-md bg-ink text-white text-[11px] whitespace-nowrap shadow-md z-30"
    >
      {content}
    </span>
  </span>
);
