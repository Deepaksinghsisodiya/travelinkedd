'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, Send, CheckCircle2 } from 'lucide-react';
import { enquirySchema, type EnquiryFormValues } from '@/lib/validations';
import { expeditions } from '@/data/expeditions';
import { Button } from '@/components/atoms/Button';

export function EnquiryForm({ defaultTour = '' }: { defaultTour?: string }) {
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      tourName: defaultTour || expeditions[0]?.title || '',
      adults: 2,
      children: 0,
      country: 'India',
    },
  });

  const onSubmit = async (data: EnquiryFormValues) => {
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'enquiry', ...data }),
      });
      const json = (await res.json()) as { reference?: string; error?: string };
      if (!res.ok) throw new Error(json.error || 'Submission failed');
      setSubmittedRef(json.reference || 'LOGGED');
      toast.success(`Enquiry ${json.reference ?? ''} received! Our expedition desk will contact you shortly.`);
      reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong. Please message us on WhatsApp or try again.');
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-[#14241B] text-[#F8F6F1] p-8 border border-white/10 space-y-4">
        <CheckCircle2 className="h-10 w-10 text-[#D9922B]" />
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D9922B]">
          Reference: {submittedRef}
        </p>
        <h3 className="font-display text-2xl font-medium">Enquiry Received</h3>
        <p className="text-sm text-[#F8F6F1]/80 leading-relaxed">
          Thank you for reaching out to Travelinkedd Expeditions. Our curator team will review your preferred route and get back to you with full itinerary and availability details.
        </p>
        <Button variant="primary" size="sm" onClick={() => setSubmittedRef(null)}>
          Send Another Enquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-[#525852] mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            {...register('fullName')}
            placeholder="Your full name"
            className="w-full bg-white border border-[#DDD6C9] px-4 py-3 text-sm text-[#141714] focus:outline-none focus:border-[#C85A28]"
          />
          {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-[#525852] mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            {...register('email')}
            placeholder="you@example.com"
            className="w-full bg-white border border-[#DDD6C9] px-4 py-3 text-sm text-[#141714] focus:outline-none focus:border-[#C85A28]"
          />
          {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-[#525852] mb-1.5">
            Phone / WhatsApp *
          </label>
          <input
            type="tel"
            {...register('phone')}
            placeholder="+91 98111 19890"
            className="w-full bg-white border border-[#DDD6C9] px-4 py-3 text-sm text-[#141714] focus:outline-none focus:border-[#C85A28]"
          />
          {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-[#525852] mb-1.5">
            Country *
          </label>
          <input
            type="text"
            {...register('country')}
            placeholder="India"
            className="w-full bg-white border border-[#DDD6C9] px-4 py-3 text-sm text-[#141714] focus:outline-none focus:border-[#C85A28]"
          />
          {errors.country && <p className="text-xs text-red-600 mt-1">{errors.country.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-1">
          <label className="block text-xs font-medium uppercase tracking-wider text-[#525852] mb-1.5">
            Adults *
          </label>
          <input
            type="number"
            min={1}
            {...register('adults', { valueAsNumber: true })}
            className="w-full bg-white border border-[#DDD6C9] px-4 py-3 text-sm text-[#141714] focus:outline-none focus:border-[#C85A28]"
          />
        </div>
        <div className="sm:col-span-1">
          <label className="block text-xs font-medium uppercase tracking-wider text-[#525852] mb-1.5">
            Children
          </label>
          <input
            type="number"
            min={0}
            {...register('children', { valueAsNumber: true })}
            className="w-full bg-white border border-[#DDD6C9] px-4 py-3 text-sm text-[#141714] focus:outline-none focus:border-[#C85A28]"
          />
        </div>
        <div className="sm:col-span-1">
          <label className="block text-xs font-medium uppercase tracking-wider text-[#525852] mb-1.5">
            Expedition *
          </label>
          <select
            {...register('tourName')}
            className="w-full bg-white border border-[#DDD6C9] px-3 py-3 text-sm text-[#141714] focus:outline-none focus:border-[#C85A28]"
          >
            {expeditions.map((exp) => (
              <option key={exp.id} value={exp.title}>
                {exp.title}
              </option>
            ))}
            <option value="Custom Private Expedition">Custom Private Expedition</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-[#525852] mb-1.5">
          Message / Travel Dates *
        </label>
        <textarea
          rows={4}
          {...register('message')}
          placeholder="Share your preferred dates, motorcycle/4x4 preference, or group size..."
          className="w-full bg-white border border-[#DDD6C9] px-4 py-3 text-sm text-[#141714] focus:outline-none focus:border-[#C85A28]"
        />
        {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message.message}</p>}
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Submit Enquiry
      </Button>
    </form>
  );
}
