'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowRight, Loader2 } from 'lucide-react';
import { newsletterSchema, type NewsletterFormValues } from '@/lib/validations';
import { cn } from '@/lib/utils';

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewsletterFormValues>({
    resolver: zodResolver(newsletterSchema),
  });

  const onSubmit = async (data: NewsletterFormValues) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to subscribe');
      toast.success('Subscribed to Travelinkedd expedition dispatches!');
      reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to subscribe right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full" noValidate>
      <div className="flex items-stretch gap-2">
        <input
          type="email"
          placeholder="Your email address"
          aria-label="Email address for newsletter"
          {...register('email')}
          className={cn(
            'flex-1 rounded-full px-5 py-3 text-sm focus:outline-none',
            dark
              ? 'bg-white/10 text-white placeholder:text-white/45 border border-white/15 focus:border-[#D47422]'
              : 'bg-white text-[#121A1F] placeholder:text-[#4C5B63] border border-black/15 focus:border-[#D47422]'
          )}
        />
        <button
          type="submit"
          disabled={submitting}
          aria-label="Subscribe"
          className="rounded-full bg-[#D47422] hover:bg-[#BA6117] text-white px-5 py-3 text-xs font-semibold transition-colors inline-flex items-center justify-center disabled:opacity-60 cursor-pointer shrink-0"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
      {errors.email && (
        <p className="text-xs text-[#E57373] mt-1.5">{errors.email.message}</p>
      )}
    </form>
  );
}
