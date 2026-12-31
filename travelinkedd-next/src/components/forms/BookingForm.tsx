'use client';

import React, { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Bike,
  Car,
  KeyRound,
  Loader2,
  MessageCircle,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { bookingSchema, type BookingFormValues } from '@/lib/validations';
import { expeditions as staticExpeditions } from '@/data/expeditions';
import { siteConfig } from '@/config/site';
import { cn, formatWhatsAppUrl } from '@/lib/utils';
import { Button } from '@/components/atoms/Button';
import type { PublicDepartureDto, PublicSubmissionResponse } from '@/lib/backend-api';

interface LiveExpeditionOption {
  slug: string;
  title: string;
  duration: string;
  nextDepartureLabel?: string;
}

const STEPS = [
  'Expedition & Date',
  'Travellers & Stays',
  'Contact Details',
  'Review & Submit',
];

const ROOM_OPTIONS = [
  { value: 'Twin Sharing', label: 'Twin Sharing', note: 'Shared room with fellow rider/traveller', icon: Users },
  { value: 'Single Supplement', label: 'Single Supplement', note: 'Private room throughout the route', icon: User },
  { value: 'Private Suite / Family', label: 'Private Suite / Family', note: 'Upgraded suite or family arrangement', icon: BedDouble },
] as const;

const VEHICLE_OPTIONS = [
  { value: 'Own Motorcycle / 4x4', label: 'Own Motorcycle / 4x4', note: 'Bring your own machine to the convoy', icon: Bike },
  { value: 'Rental Motorcycle', label: 'Rental Motorcycle', note: 'Well-maintained fleet motorcycle', icon: KeyRound },
  { value: 'Rental 4x4 SUV', label: 'Rental 4x4 SUV', note: 'Expedition-ready 4WD SUV rental', icon: Car },
  { value: 'Seat in Lead / Sweep Vehicle', label: 'Seat in Lead / Sweep', note: 'Ride along with our crew vehicle', icon: ShieldCheck },
] as const;

function formatBatchDates(startIso: string, endIso: string): string {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const fmt: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' };
  return `${s.toLocaleDateString('en-GB', fmt)} – ${e.toLocaleDateString('en-GB', fmt)}`;
}

export function BookingForm({
  defaultSlug,
  defaultDepartureId,
  defaultDate,
  enableWhatsAppHandoff = true,
  seatHoldMinutes = 30,
}: {
  defaultSlug?: string;
  defaultDepartureId?: string;
  defaultDate?: string;
  enableWhatsAppHandoff?: boolean;
  seatHoldMinutes?: number;
}) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [submission, setSubmission] = useState<PublicSubmissionResponse | null>(null);
  const [liveDepartures, setLiveDepartures] = useState<PublicDepartureDto[]>([]);
  const [loadingDepartures, setLoadingDepartures] = useState(false);
  const [expeditionOptions, setExpeditionOptions] = useState<LiveExpeditionOption[]>(() =>
    staticExpeditions.map((e) => ({
      slug: e.slug,
      title: e.title,
      duration: e.duration,
      nextDepartureLabel: e.departureDates[0],
    }))
  );

  const initialExp =
    staticExpeditions.find((e) => e.slug === defaultSlug) || staticExpeditions[0];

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
      expeditionSlug: defaultSlug || initialExp.slug,
      departureId: defaultDepartureId || '',
      departureDate: defaultDate || initialExp.departureDates[0] || 'On Request',
      adults: 2,
      children: 0,
      roomPreference: 'Twin Sharing',
      vehiclePreference: 'Own Motorcycle / 4x4',
      country: 'India',
    },
  });

  const values = useWatch({ control });
  const selectedOption =
    expeditionOptions.find((e) => e.slug === values.expeditionSlug) || {
      slug: initialExp.slug,
      title: initialExp.title,
      duration: initialExp.duration,
      nextDepartureLabel: initialExp.departureDates[0],
    };
  const selectedStaticExp = staticExpeditions.find((e) => e.slug === values.expeditionSlug);

  useEffect(() => {
    let active = true;
    fetch('/api/catalog?list=expeditions')
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { expeditions?: LiveExpeditionOption[] } | null) => {
        if (!active || !json?.expeditions?.length) return;
        setExpeditionOptions((prev) => {
          const map = new Map(prev.map((p) => [p.slug, p]));
          for (const item of json.expeditions!) {
            map.set(item.slug, item);
          }
          return Array.from(map.values());
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoadingDepartures(true);
      try {
        const res = await fetch(`/api/catalog?slug=${encodeURIComponent(selectedOption.slug)}`);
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
  }, [defaultDepartureId, selectedOption.slug, setValue]);

  const nextStep = async () => {
    const fieldsByStep: (keyof BookingFormValues)[][] = [
      ['expeditionSlug', 'departureDate'],
      ['adults', 'children', 'roomPreference', 'vehiclePreference'],
      ['fullName', 'email', 'country', 'phone'],
    ];
    const valid = await trigger(fieldsByStep[step]);
    if (valid) {
      setDirection(1);
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }
  };

  const prevStep = () => {
    setDirection(-1);
    setStep((s) => Math.max(0, s - 1));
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
      `Hi Travelinkedd! Reference: ${submission.reference} for ${selectedOption.title} (${values.departureDate}) — ${values.adults} adults. Name: ${values.fullName}`
    );
    const isSeatHold = submission.kind === 'seat_hold_pending_verification';

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="bg-[#0C1512] text-white rounded-2xl p-6 sm:p-10 border border-white/15 space-y-5 shadow-2xl"
      >
        <div className="h-14 w-14 rounded-full bg-[#D6A24C]/15 border border-[#D6A24C]/60 flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#D6A24C"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-7 w-7"
            aria-hidden="true"
          >
            <motion.path
              d="M5 13l4 4L19 7"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
          {isSeatHold ? `Provisional Seat Hold • ${seatHoldMinutes} Minutes` : 'Custom Request Logged'} • Ref: {submission.reference}
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold">
          {isSeatHold ? 'Seats Temporarily Reserved' : 'Booking Request Received'}
        </h2>
        <p className="text-sm text-white/80 leading-relaxed max-w-xl">
          Thank you, <span className="font-semibold text-white">{values.fullName}</span>. {submission.message}
        </p>
        <div className="flex flex-wrap gap-3 sm:gap-4 pt-2">
          {enableWhatsAppHandoff && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full min-h-[44px] bg-[#BE5224] hover:bg-[#9E421B] text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Fast-Track on WhatsApp
            </a>
          )}
          <Button variant="light" onClick={() => { setSubmission(null); setDirection(-1); setStep(0); }} className="w-full sm:w-auto">
            Submit Another Request
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="bg-white border border-[#E2DAD0] rounded-2xl p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-8">
      <div className="space-y-3 pb-5 sm:pb-6 border-b border-[#E2DAD0]">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {STEPS.map((label, idx) => (
            <div
              key={label}
              className={cn(
                'p-2.5 sm:p-3 border rounded-2xl text-xs transition-all duration-300',
                idx === step
                  ? 'border-[#BE5224] bg-[#BE5224]/5 text-[#121A17] font-semibold shadow-xs'
                  : idx < step
                    ? 'border-[#0C1512] bg-[#0C1512] text-white'
                    : 'border-[#E2DAD0] text-[#525E58]'
              )}
            >
              <span className="block text-[10px] font-mono uppercase tracking-wider opacity-75">
                0{idx + 1}
              </span>
              <span className="block mt-0.5 break-words leading-snug">{label}</span>
            </div>
          ))}
        </div>
        {/* Animated Progress Track */}
        <div className="h-1 bg-[#E2DAD0] rounded-full overflow-hidden">
          <motion.div
            animate={{ scaleX: (step + 1) / STEPS.length }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full bg-gradient-to-r from-[#BE5224] to-[#D6A24C] origin-left"
          />
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 overflow-x-clip" noValidate>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 24 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E58] mb-2">
                Select Expedition *
              </label>
              <select
                {...register('expeditionSlug')}
                onChange={(e) => {
                  setValue('expeditionSlug', e.target.value);
                  setValue('departureId', '');
                }}
                className="w-full min-h-[44px] rounded-xl border border-[#E2DAD0] bg-[#F4F0E8] px-3.5 py-2.5 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#BE5224]"
              >
                {expeditionOptions.map((exp) => (
                  <option key={exp.slug} value={exp.slug}>
                    {exp.title} ({exp.duration})
                  </option>
                ))}
              </select>
            </div>

            {loadingDepartures && (
              <p className="text-xs text-[#525E58]">Checking live batch availability...</p>
            )}

            {liveDepartures.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#525E58]">
                  Live Scheduled Batches
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                          'text-left p-3.5 rounded-2xl border transition-colors cursor-pointer',
                          selected
                            ? 'border-[#BE5224] bg-[#BE5224]/5'
                            : 'border-[#E2DAD0] bg-[#F4F0E8]/60 hover:border-[#0C1512]',
                          soldOut && 'opacity-50 cursor-not-allowed'
                        )}
                      >
                        <p className="text-sm font-semibold text-[#121A17]">{dep.departureName}</p>
                        <p className="text-xs text-[#525E58] mt-0.5">
                          {formatBatchDates(dep.startDateUtc, dep.endDateUtc)}
                        </p>
                        <p className="text-xs font-semibold text-[#BE5224] mt-1">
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
                      'text-left p-3.5 rounded-2xl border transition-colors cursor-pointer',
                      !values.departureId ? 'border-[#BE5224] bg-[#BE5224]/5' : 'border-[#E2DAD0]'
                    )}
                  >
                    <p className="text-sm font-semibold text-[#121A17]">Flexible / Private Dates</p>
                    <p className="text-xs text-[#525E58] mt-0.5">Request custom departure dates or quote</p>
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E58] mb-2">
                Preferred Departure Date / Window *
              </label>
              <input
                type="text"
                {...register('departureDate')}
                placeholder="e.g. 12–20 February 2027 or Custom Dates"
                className="w-full min-h-[44px] rounded-xl border border-[#E2DAD0] bg-[#F4F0E8] px-4 py-2.5 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#BE5224]"
              />
              {errors.departureDate && (
                <p className="text-xs text-red-600 mt-1">{errors.departureDate.message}</p>
              )}
              {selectedStaticExp && selectedStaticExp.departureDates.length > 0 && liveDepartures.length === 0 && (
                <p className="text-xs text-[#525E58] mt-2">
                  Verified batch dates: {selectedStaticExp.departureDates.join(' • ')}
                </p>
              )}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E58] mb-2">
                  Number of Adults *
                </label>
                <input
                  type="number"
                  min={1}
                  {...register('adults', { valueAsNumber: true })}
                  className="w-full min-h-[44px] rounded-xl border border-[#E2DAD0] bg-[#F4F0E8] px-4 py-2.5 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#BE5224]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E58] mb-2">
                  Number of Children
                </label>
                <input
                  type="number"
                  min={0}
                  {...register('children', { valueAsNumber: true })}
                  className="w-full min-h-[44px] rounded-xl border border-[#E2DAD0] bg-[#F4F0E8] px-4 py-2.5 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#BE5224]"
                />
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#525E58]">
                Room Preference *
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {ROOM_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = values.roomPreference === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setValue('roomPreference', opt.value, { shouldValidate: true })}
                      aria-pressed={active}
                      className={cn(
                        'text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col gap-2 min-h-[96px]',
                        active
                          ? 'border-[#BE5224] bg-[#BE5224]/6 shadow-sm ring-1 ring-[#BE5224]/25'
                          : 'border-[#E2DAD0] bg-[#F4F0E8]/60 hover:border-[#0C1512]/35 hover:bg-white'
                      )}
                    >
                      <span
                        className={cn(
                          'h-8 w-8 rounded-xl flex items-center justify-center transition-colors',
                          active ? 'bg-[#BE5224] text-white' : 'bg-white border border-[#E2DAD0] text-[#0C1512]'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#121A17] leading-snug">{opt.label}</p>
                        <p className="text-[11px] text-[#525E58] mt-0.5 leading-snug">{opt.note}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#525E58]">
                Vehicle Preference *
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {VEHICLE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = values.vehiclePreference === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setValue('vehiclePreference', opt.value, { shouldValidate: true })}
                      aria-pressed={active}
                      className={cn(
                        'text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center gap-3.5',
                        active
                          ? 'border-[#BE5224] bg-[#BE5224]/6 shadow-sm ring-1 ring-[#BE5224]/25'
                          : 'border-[#E2DAD0] bg-[#F4F0E8]/60 hover:border-[#0C1512]/35 hover:bg-white'
                      )}
                    >
                      <span
                        className={cn(
                          'h-10 w-10 rounded-xl shrink-0 flex items-center justify-center transition-colors',
                          active ? 'bg-[#BE5224] text-white' : 'bg-white border border-[#E2DAD0] text-[#0C1512]'
                        )}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#121A17] leading-snug break-words">{opt.label}</p>
                        <p className="text-[11px] text-[#525E58] mt-0.5 leading-snug">{opt.note}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E58] mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  {...register('fullName')}
                  className="w-full min-h-[44px] rounded-xl border border-[#E2DAD0] bg-[#F4F0E8] px-4 py-2.5 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#BE5224]"
                />
                {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>}
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E58] mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className="w-full min-h-[44px] rounded-xl border border-[#E2DAD0] bg-[#F4F0E8] px-4 py-2.5 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#BE5224]"
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E58] mb-2">
                  Country *
                </label>
                <input
                  type="text"
                  {...register('country')}
                  className="w-full min-h-[44px] rounded-xl border border-[#E2DAD0] bg-[#F4F0E8] px-4 py-2.5 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#BE5224]"
                />
                {errors.country && <p className="text-xs text-red-600 mt-1">{errors.country.message}</p>}
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E58] mb-2">
                  Contact / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  {...register('phone')}
                  className="w-full min-h-[44px] rounded-xl border border-[#E2DAD0] bg-[#F4F0E8] px-4 py-2.5 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#BE5224]"
                />
                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E58] mb-2">
                Special Requirements / Additional Message
              </label>
              <textarea
                rows={3}
                {...register('specialRequirements')}
                placeholder="Dietary preferences, riding experience, or permit questions..."
                className="w-full rounded-xl border border-[#E2DAD0] bg-[#F4F0E8] px-4 py-3 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#BE5224]"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-[#F4F0E8] border border-[#E2DAD0] rounded-2xl p-5 sm:p-6 space-y-4 text-sm">
            <h3 className="font-display text-2xl font-semibold text-[#121A17]">Review Your Booking Request</h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#525E58]">Expedition</dt>
                <dd className="font-medium text-[#121A17] mt-0.5 break-words">{selectedOption.title}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#525E58]">Departure</dt>
                <dd className="font-medium text-[#121A17] mt-0.5 break-words">{values.departureDate}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#525E58]">Travellers</dt>
                <dd className="font-medium text-[#121A17] mt-0.5 break-words">{values.adults} Adults, {values.children} Children</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#525E58]">Preferences</dt>
                <dd className="font-medium text-[#121A17] mt-0.5 break-words">{values.roomPreference} • {values.vehiclePreference}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#525E58]">Contact</dt>
                <dd className="font-medium text-[#121A17] mt-0.5 break-words">{values.fullName} ({values.phone})</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#525E58]">Email / Country</dt>
                <dd className="font-medium text-[#121A17] mt-0.5 break-all">{values.email} • {values.country}</dd>
              </div>
            </dl>
            <p className="text-xs text-[#525E58] pt-3 border-t border-[#E2DAD0]">
              Submitting this form registers a provisional request with Travelinkedd Expeditions. Official confirmation and payment details are issued after desk verification.
            </p>
          </div>
        )}
          </motion.div>
        </AnimatePresence>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-4 border-t border-[#E2DAD0]">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={step === 0}
            className="w-full sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          {step < STEPS.length - 1 ? (
            <Button type="button" variant="primary" onClick={nextStep} className="w-full sm:w-auto">
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" variant="primary" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Booking Request
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
