'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Check, FileDown, Link2, Share2 } from 'lucide-react';

export function ExpeditionShareActions({
  title,
  duration,
  country,
}: {
  title: string;
  duration: string;
  country: string;
}) {
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    toast.info('Choose "Save as PDF" in the print dialog for a clean dossier.');
    window.setTimeout(() => window.print(), 180);
  };

  const handleShareWhatsApp = () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = `Check out this Travelinkedd expedition: ${title} (${country} • ${duration}) — ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success('Expedition link copied!');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link automatically.');
    }
  };

  return (
    <div data-no-print="true" className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
      <button
        type="button"
        onClick={handlePrint}
        className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-md border border-[#E2DAD0] bg-white hover:border-[#BE5224] hover:text-[#BE5224] text-[#121A17] text-[11px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.1em] transition-colors cursor-pointer min-h-[40px] whitespace-nowrap"
      >
        <FileDown className="h-3.5 w-3.5 shrink-0" />
        <span className="sm:hidden">PDF</span>
        <span className="hidden sm:inline">Save PDF Dossier</span>
      </button>

      <button
        type="button"
        onClick={handleShareWhatsApp}
        className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-md border border-[#E2DAD0] bg-white hover:border-[#1B7A43] hover:text-[#156336] text-[#121A17] text-[11px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.1em] transition-colors cursor-pointer min-h-[40px] whitespace-nowrap"
      >
        <Share2 className="h-3.5 w-3.5 shrink-0" />
        <span className="sm:hidden">WhatsApp</span>
        <span className="hidden sm:inline">Share on WhatsApp</span>
      </button>

      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-md border border-[#E2DAD0] bg-white hover:border-[#0C1512] text-[#121A17] text-[11px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.1em] transition-colors cursor-pointer min-h-[40px] whitespace-nowrap"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-[#156336] shrink-0" /> : <Link2 className="h-3.5 w-3.5 shrink-0" />}
        <span className="sm:hidden">{copied ? 'Copied' : 'Copy'}</span>
        <span className="hidden sm:inline">{copied ? 'Link Copied' : 'Copy Link'}</span>
      </button>
    </div>
  );
}
