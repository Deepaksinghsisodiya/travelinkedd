import React from 'react';
import { Outlet } from 'react-router-dom';
import { CalendarCheck2, Compass, Globe, ShieldCheck } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: CalendarCheck2,
    title: 'Concurrency-Safe Departures',
    desc: 'Automated 30-minute seat holds and live capacity tracking across India, Nepal, Bhutan, Tibet & Central Asia.',
  },
  {
    icon: ShieldCheck,
    title: '16-State Booking & Finance Governance',
    desc: 'End-to-end CRM conversion, PDF invoices, verified receipts, and 7-step refund settlement.',
  },
  {
    icon: Globe,
    title: 'Live Website Studio Sync',
    desc: 'Manage Hero banners, itineraries, testimonials, and legal pages directly onto travelinkedd-next.',
  },
];

export const AuthLayout: React.FC = () => (
  <div className="min-h-screen bg-ivory grid grid-cols-1 lg:grid-cols-12">
    <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-[#14392C] via-[#102B21] to-[#0B1E17] text-white p-12 flex-col justify-between relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #C77B45 0%, transparent 70%)' }}
      />

      <div className="relative flex items-center gap-3">
        <div className="h-11 w-11 rounded-2xl bg-accent shadow-lg shadow-accent/30 flex items-center justify-center">
          <Compass className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-display font-semibold text-lg tracking-tight leading-none">Travelinkedd</p>
          <p className="text-[11px] uppercase tracking-[0.16em] text-white/60 mt-1">
            Operations Platform
          </p>
        </div>
      </div>

      <div className="relative space-y-6 max-w-md">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-medium text-accent">
            Travelinkedd Odysseys LLP
          </span>
          <h2 className="font-display text-3xl font-semibold leading-snug">
            Centralized Expedition, Booking &amp; CMS Control
          </h2>
          <p className="text-sm text-white/75 leading-relaxed">
            Built for motorcycle and 4WD self-drive operations—from CRM lead capture through departure dispatch, verified payments, and live website publishing.
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-white/10">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-white/10 text-accent flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{item.title}</p>
                  <p className="text-[11px] text-white/65 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="relative text-xs text-white/50">
        Authorised Tour Partner of Royal Enfield • Encrypted RBAC Admin Portal
      </p>
    </div>

    <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 sm:p-10">
      <div className="lg:hidden flex items-center gap-2.5 mb-6">
        <div className="h-9 w-9 rounded-xl bg-accent flex items-center justify-center">
          <Compass className="h-5 w-5 text-white" />
        </div>
        <span className="font-display font-semibold text-lg text-ink">Travelinkedd Admin</span>
      </div>

      <div className="w-full max-w-md saas-card p-7 sm:p-9">
        <Outlet />
      </div>
    </div>
  </div>
);
