import React from 'react';
import { Outlet } from 'react-router-dom';

const HIGHLIGHTS = [
  {
    code: '01',
    title: 'Concurrency-Safe Departures',
    desc: 'Automated 30-minute seat holds and live capacity tracking across India, Nepal, Bhutan, Tibet & Central Asia.',
  },
  {
    code: '02',
    title: '16-State Booking & Finance Governance',
    desc: 'End-to-end CRM conversion, PDF invoices, verified receipts, and 7-step refund settlement.',
  },
  {
    code: '03',
    title: 'Live Website Studio Sync',
    desc: 'Manage Hero banners, itineraries, testimonials, and legal pages directly onto travelinkedd-next.',
  },
];

export const AuthLayout: React.FC = () => (
  <div className="min-h-screen bg-ivory grid grid-cols-1 lg:grid-cols-12">
    <div className="hidden lg:flex lg:col-span-5 bg-[#111815] text-white p-12 flex-col justify-between border-r border-white/10">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg border border-white/20 bg-white/[0.06] flex items-center justify-center font-display text-lg font-semibold text-[#C06332]">
          T
        </div>
        <div>
          <p className="font-display font-semibold text-base tracking-tight leading-none text-white">
            Travelinkedd
          </p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-white/50 mt-1">
            Operations Platform
          </p>
        </div>
      </div>

      <div className="space-y-8 max-w-md">
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C06332]">
            Travelinkedd Odysseys LLP
          </p>
          <h2 className="font-display text-3xl font-semibold leading-snug text-white">
            Centralized Expedition, Booking &amp; CMS Control
          </h2>
          <p className="text-sm text-white/70 leading-relaxed">
            Built for motorcycle and 4WD self-drive operations—from CRM lead capture through departure dispatch, verified payments, and live website publishing.
          </p>
        </div>

        <div className="divide-y divide-white/10 border-y border-white/10">
          {HIGHLIGHTS.map((item) => (
            <div key={item.title} className="py-4 flex items-start gap-4">
              <span className="font-mono text-xs font-semibold text-[#C06332] pt-0.5 shrink-0">
                {item.code}
              </span>
              <div>
                <p className="text-xs font-semibold text-white">{item.title}</p>
                <p className="text-[11px] text-white/60 leading-relaxed mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-white/45">
        Authorised Tour Partner of Royal Enfield • Encrypted RBAC Admin Portal
      </p>
    </div>

    <div className="lg:col-span-7 flex flex-col items-center justify-center p-5 sm:p-10">
      <div className="lg:hidden flex items-center gap-2.5 mb-6">
        <div className="h-9 w-9 rounded-lg bg-[#111815] text-[#C06332] border border-line flex items-center justify-center font-display font-semibold">
          T
        </div>
        <span className="font-display font-semibold text-lg text-ink">Travelinkedd Admin</span>
      </div>

      <div className="w-full max-w-md saas-card p-6 sm:p-8">
        <Outlet />
      </div>
    </div>
  </div>
);
