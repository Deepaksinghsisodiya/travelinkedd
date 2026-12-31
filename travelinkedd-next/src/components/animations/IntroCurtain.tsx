'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass } from 'lucide-react';

const SESSION_KEY = 'tl_intro_seen';

export function IntroCurtain() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) return;
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      return;
    }

    const startRaf = requestAnimationFrame(() => setVisible(true));
    const timer = window.setTimeout(() => setVisible(false), 720);
    return () => {
      cancelAnimationFrame(startRaf);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          data-no-print="true"
          initial={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[80] bg-[#0C1512] flex items-center justify-center pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-3 text-white"
          >
            <motion.div
              animate={{ rotate: 90 }}
              transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
            >
              <Compass className="h-7 w-7 text-[#D6A24C]" strokeWidth={1.6} />
            </motion.div>
            <p className="font-display text-sm sm:text-base font-semibold tracking-[0.34em] uppercase">
              Travelinkedd
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
