import React from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';

const HIGHLIGHTS = [
  {
    code: '01',
    title: 'Concurrency-Safe Departures',
    desc: 'Automated 30-minute seat holds and live capacity tracking across India, Nepal, Bhutan, Tibet & Central Asia.',
    accent: 'from-[#BE5224] to-[#D46233]',
  },
  {
    code: '02',
    title: '16-State Booking & Finance Governance',
    desc: 'End-to-end CRM conversion, PDF invoices, verified receipts, and 7-step refund settlement.',
    accent: 'from-[#B8862D] to-[#D6A24C]',
  },
  {
    code: '03',
    title: 'Live Website Studio Sync',
    desc: 'Toggle UI sections, payments, email triggers, Hero banners, itineraries, and legal pages instantly.',
    accent: 'from-[#174233] to-[#2D6A5F]',
  },
];

export const AuthLayout: React.FC = () => (
  <div className="min-h-screen bg-ivory grid grid-cols-1 lg:grid-cols-12">
    <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#08100D] via-[#0F1F18] to-[#0C1512] text-white p-12 flex-col justify-between">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#BE5224]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -right-24 h-80 w-80 rounded-full bg-[#D6A24C]/18 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex items-center gap-3"
      >
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#BE5224] via-[#D46233] to-[#D6A24C] flex items-center justify-center font-display text-lg font-bold text-white shadow-lg shadow-[#BE5224]/35">
          T
        </div>
        <div>
          <p className="font-display font-semibold text-base tracking-tight leading-none text-white">
            Travelinkedd
          </p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#D6A24C]/90 mt-1">
            Admin Studio
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 space-y-8 max-w-md"
      >
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
            Travelinkedd Odysseys LLP
          </p>
          <h2 className="font-display text-3xl font-semibold leading-snug text-white">
            Centralized Expedition, Booking &amp; CMS Control
          </h2>
          <p className="text-sm text-stone-300 leading-relaxed">
            Built for motorcycle and 4WD self-drive operations—from CRM lead capture through departure dispatch, verified payments, and live website publishing.
          </p>
        </div>

        <div className="space-y-3">
          {HIGHLIGHTS.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.16 + idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-4 flex items-start gap-3.5"
            >
              <span
                className={`h-7 w-7 rounded-lg bg-gradient-to-br ${item.accent} text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0 shadow-sm`}
              >
                {item.code}
              </span>
              <div>
                <p className="text-xs font-semibold text-white">{item.title}</p>
                <p className="text-[11px] text-stone-300/80 leading-relaxed mt-0.5">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <p className="relative z-10 text-xs text-stone-400">
        Authorised Tour Partner of Royal Enfield • Encrypted RBAC Admin Portal
      </p>
    </div>

    <div className="lg:col-span-7 flex flex-col items-center justify-center p-5 sm:p-10">
      <div className="lg:hidden flex items-center gap-2.5 mb-6">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#BE5224] via-[#D46233] to-[#D6A24C] text-white flex items-center justify-center font-display font-bold shadow-lg shadow-[#BE5224]/30">
          T
        </div>
        <span className="font-display font-semibold text-lg text-ink">Travelinkedd Admin</span>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md saas-card p-6 sm:p-8"
      >
        <Outlet />
      </motion.div>
    </div>
  </div>
);
