'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';

export function CursorPill() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const springX = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.4 });

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    const rafId = requestAnimationFrame(() => setEnabled(true));

    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX + 14);
      mouseY.set(e.clientY + 14);
      const target = e.target as HTMLElement | null;
      const tagged = target?.closest('[data-cursor]')?.getAttribute('data-cursor') || null;
      setLabel(tagged);
    };

    const onLeaveWindow = () => setLabel(null);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeaveWindow);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeaveWindow);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      data-no-print="true"
      style={{ x: springX, y: springY }}
      className="fixed top-0 left-0 z-[70] pointer-events-none select-none"
    >
      <AnimatePresence>
        {label && (
          <motion.span
            key={label}
            initial={{ opacity: 0, scale: 0.78 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.78 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#BE5224] text-white border border-[#D6A24C]/40 text-[10px] font-semibold uppercase tracking-[0.16em] shadow-xl shadow-black/30 whitespace-nowrap"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
