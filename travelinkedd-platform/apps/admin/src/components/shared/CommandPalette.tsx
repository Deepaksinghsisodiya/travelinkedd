import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarClock,
  CreditCard,
  Globe,
  Mail,
  MessageSquareMore,
  Search,
  SlidersHorizontal,
  TicketCheck,
  X,
  type LucideIcon,
} from 'lucide-react';
import { adminNavGroups } from '@/config/navigation';
import { PERMISSIONS } from '@/constants/permissions';
import { useAppSelector } from '@/redux/hooks';
import { useGlobalSearchQuery } from '@/redux/services/cmsOperationsSystemApi';
import { ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { cn } from '@/utils/cn';

interface PaletteEntry {
  id: string;
  section: 'Quick Actions' | 'Live Matches' | 'Go to Page';
  label: string;
  subtitle?: string;
  route: string;
  icon: LucideIcon;
  badge?: string;
}

const FAST_ACTIONS: Array<PaletteEntry & { permission?: string }> = [
  {
    id: 'act-booking',
    section: 'Quick Actions',
    label: 'New Manual Booking',
    subtitle: 'Reserve seats & issue provisional invoice',
    route: '/bookings?new=1',
    icon: TicketCheck,
    permission: PERMISSIONS.BOOKINGS_CREATE,
  },
  {
    id: 'act-enquiry',
    section: 'Quick Actions',
    label: 'Log New CRM Enquiry',
    subtitle: 'Capture incoming rider or 4x4 lead',
    route: '/enquiries?new=1',
    icon: MessageSquareMore,
    permission: PERMISSIONS.ENQUIRIES_MANAGE,
  },
  {
    id: 'act-departure',
    section: 'Quick Actions',
    label: 'Schedule New Departure',
    subtitle: 'Create a 2027 batch & set seat capacity',
    route: '/departures?new=1',
    icon: CalendarClock,
    permission: PERMISSIONS.DEPARTURES_MANAGE,
  },
  {
    id: 'act-toggles',
    section: 'Quick Actions',
    label: 'Toggle Website Sections ON / OFF',
    subtitle: 'Show or hide homepage blocks & UI features',
    route: '/configuration?tab=ui',
    icon: SlidersHorizontal,
    permission: PERMISSIONS.SETTINGS_MANAGE,
  },
  {
    id: 'act-payments',
    section: 'Quick Actions',
    label: 'Configure Payment Methods',
    subtitle: 'Bank Transfer, Cheque, UPI QR, Razorpay & Stripe',
    route: '/configuration?tab=payments',
    icon: CreditCard,
    permission: PERMISSIONS.SETTINGS_MANAGE,
  },
  {
    id: 'act-email',
    section: 'Quick Actions',
    label: 'Configure Email Service & Alerts',
    subtitle: 'SMTP settings, templates & event triggers',
    route: '/configuration?tab=email',
    icon: Mail,
    permission: PERMISSIONS.SETTINGS_MANAGE,
  },
  {
    id: 'act-studio',
    section: 'Quick Actions',
    label: 'Edit Hero & Homepage Content',
    subtitle: 'Open visual Website Studio customizer',
    route: '/website-builder',
    icon: Globe,
    permission: PERMISSIONS.CMS_PUBLISH,
  },
];

export const CommandPalette: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const navigate = useNavigate();
  const permissions = useAppSelector((s) => s.auth.user?.permissions ?? []);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmed = query.trim();
  const { data: searchRes, isFetching: searchFetching } = useGlobalSearchQuery(trimmed, {
    skip: !open || trimmed.length < 2,
  });

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const q = trimmed.toLowerCase();
    const list: PaletteEntry[] = [];

    // 1. Live database matches first when searching
    if (trimmed.length >= 2 && searchRes?.data?.length) {
      for (const hit of searchRes.data.slice(0, 6)) {
        list.push({
          id: `live-${hit.module}-${hit.id}`,
          section: 'Live Matches',
          label: hit.title,
          subtitle: hit.subtitle,
          route: hit.route,
          icon: Search,
          badge: hit.module,
        });
      }
    }

    // 2. Fast Actions
    for (const act of FAST_ACTIONS) {
      if (act.permission && !permissions.includes(act.permission)) continue;
      if (
        !q ||
        act.label.toLowerCase().includes(q) ||
        (act.subtitle ?? '').toLowerCase().includes(q)
      ) {
        list.push(act);
      }
    }

    // 3. All permitted pages
    for (const group of adminNavGroups) {
      for (const item of group.items) {
        if (item.permission && !permissions.includes(item.permission)) continue;
        if (
          !q ||
          item.label.toLowerCase().includes(q) ||
          (item.description ?? '').toLowerCase().includes(q) ||
          group.title.toLowerCase().includes(q)
        ) {
          list.push({
            id: `page-${item.path}`,
            section: 'Go to Page',
            label: item.label,
            subtitle: item.description,
            route: item.path,
            icon: item.icon,
            badge: group.title,
          });
        }
      }
    }

    return list;
  }, [trimmed, searchRes, permissions]);

  const clampedIndex = entries.length > 0 ? Math.min(activeIndex, entries.length - 1) : 0;

  const selectEntry = (entry?: PaletteEntry) => {
    if (!entry) return;
    onClose();
    navigate(entry.route);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (entries.length ? (i + 1) % entries.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (entries.length ? (i - 1 + entries.length) % entries.length : 0));
      } else if (e.key === 'Enter' && entries[clampedIndex]) {
        e.preventDefault();
        selectEntry(entries[clampedIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const sections: PaletteEntry['section'][] = ['Live Matches', 'Quick Actions', 'Go to Page'];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px] flex items-start justify-center pt-[10vh] px-3 sm:px-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-surface border border-line shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-line">
              <Search className="h-4 w-4 text-muted shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Type a task, page, booking ref, rider, or expedition..."
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="p-1 rounded-md text-muted hover:text-ink hover:bg-ivory transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-2 space-y-3">
              {trimmed.length >= 2 && searchFetching && !(searchRes?.data?.length) && (
                <div className="space-y-1">
                  <p className="px-2.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                    Live Matches
                  </p>
                  <div className="px-2 py-1">
                    <ListRowsSkeleton rows={3} compact framed={false} />
                  </div>
                </div>
              )}

              {entries.length === 0 ? (
                <p className="py-10 text-center text-xs text-muted">
                  No matching actions, pages, or records for &ldquo;{trimmed}&rdquo;.
                </p>
              ) : (
                sections.map((sectionName) => {
                  const groupItems = entries
                    .map((entry, idx) => ({ entry, idx }))
                    .filter((x) => x.entry.section === sectionName);
                  if (groupItems.length === 0) return null;

                  return (
                    <div key={sectionName} className="space-y-1">
                      <p className="px-2.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                        {sectionName}
                      </p>
                      {groupItems.map(({ entry, idx }) => {
                        const Icon = entry.icon;
                        const active = idx === clampedIndex;
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => selectEntry(entry)}
                            className={cn(
                              'w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer',
                              active ? 'bg-primary/10 text-ink' : 'text-ink hover:bg-ivory/70'
                            )}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={cn(
                                  'h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border',
                                  active
                                    ? 'bg-primary text-white border-primary'
                                    : 'bg-ivory text-primary border-line'
                                )}
                              >
                                <Icon className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-ink truncate">{entry.label}</p>
                                {entry.subtitle && (
                                  <p className="text-xs text-muted truncate">{entry.subtitle}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {entry.badge && (
                                <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-ivory border border-line text-[10px] font-semibold uppercase tracking-wider text-muted">
                                  {entry.badge}
                                </span>
                              )}
                              <ArrowRight
                                className={cn(
                                  'h-3.5 w-3.5 transition-opacity',
                                  active ? 'text-primary opacity-100' : 'text-muted opacity-0'
                                )}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 bg-ivory/60 border-t border-line flex items-center justify-between text-[11px] text-muted">
              <span>Use ↑ ↓ to navigate · Enter to open</span>
              <span>Esc to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
