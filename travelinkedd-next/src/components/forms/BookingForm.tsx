'use client';

import React, { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import { bookingSchema, type BookingFormValues } from '@/lib/validations';
import { expeditions } from '@/data/expeditions';
import { siteConfig } from '@/config/site';
import { cn, formatWhatsAppUrl } from '@/lib/utils';
import { Button } from '@/components/atoms/Button';
import type { PublicDepartureDto, PublicSubmissionResponse } from '@/lib/backend-api';

const STEPS = [
  'Expedition & Date',
  'Travellers & Stays',
  'Contact Details',
  'Review & Submit',
];

function formatBatchDates(startIso: string, endIso: string): string {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const fmt: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' };
  return `${s.toLocaleDateString('en-GB', fmt)} – ${e.toLocaleDateString('en-GB', fmt)}`;
}

export function BookingForm({
  defaultSlug,
  defaultDepartureId,
}: {
  defaultSlug?: string;
  defaultDepartureId?: string;
}) {
  const [step, setStep] = useState(0);
  const [submission, setSubmission] = useState<PublicSubmissionResponse | null>(null);
  const [liveDepartures, setLiveDepartures] = useState<PublicDepartureDto[]>([]);
  const [loadingDepartures, setLoadingDepartures] = useState(false);

  const initialExp = expeditions.find((e) => e.slug === defaultSlug) || expeditions[0];

  const {
    register,
    handleSubmit,
    control,
    trigger,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      expeditionSlug: initialExp.slug,
      departureId: defaultDepartureId || '',
      departureDate: initialExp.departureDates[0] || 'On Request',
      adults: 2,
      children: 0,
      roomPreference: 'Twin Sharing',
      vehiclePreference: 'Own Motorcycle / 4x4',
      country: 'India',
    },
  });

  const values = useWatch({ control });
  const selectedExpedition = expeditions.find((e) => e.slug === values.expeditionSlug) || initialExp;

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoadingDepartures(true);
      try {
        const res = await fetch(`/api/catalog?slug=${encodeURIComponent(selectedExpedition.slug)}`);
        if (!res.ok) return;
        const json = (await res.json()) as { departures?: PublicDepartureDto[] };
        if (!active) return;
        const deps = json.departures ?? [];
        setLiveDepartures(deps);

        if (deps.length > 0) {
          const matched = deps.find((d) => d.id === defaultDepartureId) ?? deps.find((d) => d.availableSeats > 0);
          if (matched) {
            setValue('departureId', matched.id);
            setValue('departureDate', formatBatchDates(matched.startDateUtc, matched.endDateUtc));
          }
        }
      } catch {
        // Keep static dates cleanly if backend API isn't started locally
      } finally {
        if (active) setLoadingDepartures(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [defaultDepartureId, selectedExpedition.slug, setValue]);

  const nextStep = async () => {
    const fieldsByStep: (keyof BookingFormValues)[][] = [
      ['expeditionSlug', 'departureDate'],
      ['adults', 'children', 'roomPreference', 'vehiclePreference'],
      ['fullName', 'email', 'country', 'phone'],
    ];
    const valid = await trigger(fieldsByStep[step]);
    if (valid) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const onSubmit = async (data: BookingFormValues) => {
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as Partial<PublicSubmissionResponse> & { error?: string };
      if (!res.ok || !json.reference) {
        throw new Error(json.error || 'Unable to submit booking request right now.');
      }
      setSubmission(json as PublicSubmissionResponse);
      toast.success(
        json.kind === 'seat_hold_pending_verification'
          ? `Provisional seat hold ${json.reference} created!`
          : `Request ${json.reference} logged with our expedition desk!`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to submit right now. Please contact us via WhatsApp.');
    }
  };

  if (submission) {
    const waUrl = formatWhatsAppUrl(
      siteConfig.contact.whatsappIndia,
      `Hi Travelinkedd! Reference: ${submission.reference} for ${selectedExpedition.title} (${values.departureDate}) — ${values.adults} adults. Name: ${values.fullName}`
    );
    const isSeatHold = submission.kind === 'seat_hold_pending_verification';

    return (
      <div className="bg-[#14241B] text-[#F8F6F1] p-8 sm:p-10 border border-white/10 space-y-5">
        <CheckCircle2 className="h-12 w-12 text-[#D9922B]" />
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9922B]">
          {isSeatHold ? 'Provisional Seat Hold • 30 Minutes' : 'Custom Request Logged'} • Ref: {submission.reference}
        </p>
        <h2 className="font-display text-3xl font-medium">
          {isSeatHold ? 'Seats Temporarily Reserved' : 'Booking Request Received'}
        </h2>
        <p className="text-sm text-[#F8F6F1]/80 leading-relaxed max-w-xl">
          Thank you, <span className="font-semibold text-white">{values.fullName}</span>. {submission.message}
        </p>
        <div className="flex flex-wrap gap-4 pt-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#C85A28] text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em]"
          >
            <MessageCircle className="h-4 w-4" />
            Fast-Track on WhatsApp
          </a>
          <Button variant="light" onClick={() => { setSubmission(null); setStep(0); }}>
            Submit Another Request
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#DDD6C9] p-6 sm:p-10 space-y-8">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-6 border-b border-[#DDD6C9]">
        {STEPS.map((label, idx) => (
          <div
            key={label}
            className={cn(
              'p-3 border text-xs',
              idx === step
                ? 'border-[#C85A28] bg-[#C85A28]/5 text-[#141714] font-semibold'
                : idx < step
                  ? 'border-[#14241B] bg-[#14241B] text-white'
                  : 'border-[#DDD6C9] text-[#525852]'
            )}
          >
            <span className="block text-[10px] uppercase tracking-wider opacity-75">Step {idx + 1}</span>
            <span className="block mt-0.5 truncate">{label}</span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                Select Expedition *
              </label>
              <select
                {...register('expeditionSlug')}
                onChange={(e) => {
                  setValue('expeditionSlug', e.target.value);
                  setValue('departureId', '');
                }}
                className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
              >
                {expeditions.map((exp) => (
                  <option key={exp.slug} value={exp.slug}>
                    {exp.title} ({exp.duration})
                  </option>
                ))}
              </select>
            </div>

            {loadingDepartures && (
              <p className="text-xs text-[#525852]">Checking live batch availability...</p>
            )}

            {liveDepartures.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#525852]">
                  Live Scheduled Batches
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {liveDepartures.map((dep) => {
                    const selected = values.departureId === dep.id;
                    const soldOut = dep.availableSeats <= 0;
                    return (
                      <button
                        key={dep.id}
                        type="button"
                        disabled={soldOut}
                        onClick={() => {
                          setValue('departureId', dep.id);
                          setValue('departureDate', formatBatchDates(dep.startDateUtc, dep.endDateUtc));
                        }}
                        className={cn(
                          'text-left p-3.5 border transition-colors',
                          selected
                            ? 'border-[#C85A28] bg-[#C85A28]/5'
                            : 'border-[#DDD6C9] bg-[#F8F6F1]/50 hover:border-[#14241B]',
                          soldOut && 'opacity-50 cursor-not-allowed'
                        )}
                      >
                        <p className="text-sm font-semibold text-[#141714]">{dep.departureName}</p>
                        <p className="text-xs text-[#525852] mt-0.5">
                          {formatBatchDates(dep.startDateUtc, dep.endDateUtc)}
                        </p>
                        <p className="text-xs font-semibold text-[#C85A28] mt-1">
                          {soldOut ? 'Sold Out' : `${dep.availableSeats} of ${dep.maxCapacity} seats available`}
                        </p>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setValue('departureId', '');
                      setValue('departureDate', 'On Request / Custom Dates');
                    }}
                    className={cn(
                      'text-left p-3.5 border transition-colors',
                      !values.departureId ? 'border-[#C85A28] bg-[#C85A28]/5' : 'border-[#DDD6C9]'
                    )}
                  >
                    <p className="text-sm font-semibold text-[#141714]">Flexible / Private Dates</p>
                    <p className="text-xs text-[#525852] mt-0.5">Request custom departure dates or quote</p>
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                Preferred Departure Date / Window *
              </label>
              <input
                type="text"
                {...register('departureDate')}
                placeholder="e.g. 12–20 February 2027 or Custom Dates"
                className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
              />
              {errors.departureDate && (
                <p className="text-xs text-red-600 mt-1">{errors.departureDate.message}</p>
              )}
              {selectedExpedition.departureDates.length > 0 && liveDepartures.length === 0 && (
                <p className="text-xs text-[#525852] mt-2">
                  Verified batch dates: {selectedExpedition.departureDates.join(' • ')}
                </p>
              )}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                  Number of Adults *
                </label>
                <input
                  type="number"
                  min={1}
                  {...register('adults', { valueAsNumber: true })}
                  className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                  Number of Children
                </label>
                <input
                  type="number"
                  min={0}
                  {...register('children', { valueAsNumber: true })}
                  className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                  Room Preference *
                </label>
                <select
                  {...register('roomPreference')}
                  className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
                >
                  <option value="Twin Sharing">Twin Sharing</option>
                  <option value="Single Supplement">Single Supplement</option>
                  <option value="Private Suite / Family">Private Suite / Family</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                  Vehicle Preference *
                </label>
                <select
                  {...register('vehiclePreference')}
                  className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
                >
                  <option value="Own Motorcycle / 4x4">Own Motorcycle / 4x4</option>
                  <option value="Rental Motorcycle">Rental Motorcycle</option>
                  <option value="Rental 4x4 SUV">Rental 4x4 SUV</option>
                  <option value="Seat in Lead / Sweep Vehicle">Seat in Lead / Sweep Vehicle</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  {...register('fullName')}
                  className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
                />
                {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                  Country *
                </label>
                <input
                  type="text"
                  {...register('country')}
                  className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
                />
                {errors.country && <p className="text-xs text-red-600 mt-1">{errors.country.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                  Contact / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  {...register('phone')}
                  className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
                />
                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#525852] mb-2">
                Special Requirements / Additional Message
              </label>
              <textarea
                rows={3}
                {...register('specialRequirements')}
                placeholder="Dietary preferences, riding experience, or permit questions..."
                className="w-full border border-[#DDD6C9] bg-[#F8F6F1] px-4 py-3 text-sm focus:outline-none focus:border-[#C85A28]"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-[#F8F6F1] border border-[#DDD6C9] p-6 space-y-4 text-sm">
            <h3 className="font-display text-xl font-medium">Review Your Booking Request</h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <dt className="text-xs uppercase text-[#525852]">Expedition</dt>
                <dd className="font-medium">{selectedExpedition.title}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-[#525852]">Departure</dt>
                <dd className="font-medium">{values.departureDate}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-[#525852]">Travellers</dt>
                <dd className="font-medium">{values.adults} Adults, {values.children} Children</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-[#525852]">Preferences</dt>
                <dd className="font-medium">{values.roomPreference} • {values.vehiclePreference}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-[#525852]">Contact</dt>
                <dd className="font-medium">{values.fullName} ({values.phone})</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-[#525852]">Email / Country</dt>
                <dd className="font-medium">{values.email} • {values.country}</dd>
              </div>
            </dl>
            <p className="text-xs text-[#525852] pt-2 border-t border-[#DDD6C9]">
              Submitting this form registers a provisional request with Travelinkedd Expeditions. Official confirmation and payment details are issued after desk verification.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-[#DDD6C9]">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          {step < STEPS.length - 1 ? (
            <Button type="button" variant="primary" onClick={nextStep}>
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Booking Request
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
