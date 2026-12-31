import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  KeyRound,
  LogOut,
  Menu,
  MessageSquareMore,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  TicketCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminNavGroups } from '@/config/navigation';
import { PERMISSIONS } from '@/constants/permissions';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { clearCredentials } from '@/redux/slices/authSlice';
import {
  setMobileSidebarOpen,
  toggleSidebarCollapsed,
} from '@/redux/slices/uiSlice';
import { useLogoutMutation } from '@/redux/services/authApi';
import {
  useGetDashboardSummaryQuery,
  useGetNotificationHistoryQuery,
} from '@/redux/services/cmsOperationsSystemApi';
import { CommandPalette } from '@/components/shared/CommandPalette';
import { ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { cn } from '@/utils/cn';
import { getPublicWebsiteUrl, triggerWebsiteRevalidate } from '@/utils/websiteSync';

export const AdminLayout: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAppSelector((s) => s.auth);
  const { sidebarCollapsed, mobileSidebarOpen } = useAppSelector((s) => s.ui);
  const [logout] = useLogoutMutation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [syncingSite, setSyncingSite] = useState(false);
  const [groupOpenOverrides, setGroupOpenOverrides] = useState<Record<string, boolean>>({});

  const rightActionsRef = useRef<HTMLDivElement>(null);

  const { data: dashRes } = useGetDashboardSummaryQuery({});
  const {
    data: notifRes,
    isLoading: notifLoading,
    isFetching: notifFetching,
  } = useGetNotificationHistoryQuery(undefined, { skip: !notifOpen });

  const badgeCounts: Record<string, number> = {
    pendingBookings: dashRes?.data?.pendingBookings ?? 0,
    newEnquiries: dashRes?.data?.newEnquiries ?? 0,
    pendingDocuments: dashRes?.data?.pendingDocuments ?? 0,
  };

  const permissions = user?.permissions ?? [];
  const hasPermission = (p?: string) => !p || permissions.includes(p);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setProfileOpen(false);
        setNotifOpen(false);
        setQuickOpen(false);
        setPaletteOpen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rightActionsRef.current && !rightActionsRef.current.contains(target)) {
        setProfileOpen(false);
        setNotifOpen(false);
        setQuickOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } catch {
      // Clear local session cleanly even if server cookie already expired.
    } finally {
      dispatch(clearCredentials());
      navigate('/login');
    }
  };

  const quickActions = [
    {
      label: 'New Manual Booking',
      desc: 'Reserve seats & create invoice',
      to: '/bookings?new=1',
      icon: TicketCheck,
      permission: PERMISSIONS.BOOKINGS_CREATE,
    },
    {
      label: 'Log CRM Enquiry',
      desc: 'Capture incoming rider / 4x4 lead',
      to: '/enquiries?new=1',
      icon: MessageSquareMore,
      permission: PERMISSIONS.ENQUIRIES_MANAGE,
    },
    {
      label: 'Schedule Departure',
      desc: 'Add 2027 batch inventory',
      to: '/departures?new=1',
      icon: CalendarClock,
      permission: PERMISSIONS.DEPARTURES_MANAGE,
    },
    {
      label: 'Open Website Studio',
      desc: 'Customize live Next.js site',
      to: '/website-builder',
      icon: Globe,
      permission: PERMISSIONS.CMS_PUBLISH,
    },
    {
      label: 'Platform Setup & Config',
      desc: 'Toggle UI, payments & email',
      to: '/configuration',
      icon: SlidersHorizontal,
      permission: PERMISSIONS.SETTINGS_MANAGE,
    },
  ].filter((q) => hasPermission(q.permission));

  const GROUP_DOT_COLORS: Record<string, string> = {
    Home: 'bg-[#D6A24C]',
    'Daily Desk': 'bg-[#BE5224]',
    'Trips & Pricing': 'bg-emerald-400',
    'Website & Ops': 'bg-amber-300',
    System: 'bg-stone-400',
  };

  const renderSidebarLinks = (mobile: boolean) => (
    <div className="flex-1 overflow-y-auto px-2.5 py-3.5 space-y-3">
      {adminNavGroups.map((group) => {
        const visibleItems = group.items.filter(
          (item) => !item.permission || permissions.includes(item.permission)
        );
        if (visibleItems.length === 0) return null;

        const hasActiveChild = visibleItems.some(
          (item) => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
        );
        const isOpen =
          sidebarCollapsed && !mobile
            ? true
            : hasActiveChild
              ? (groupOpenOverrides[group.title] ?? true)
              : (groupOpenOverrides[group.title] ?? group.defaultOpen ?? true);

        return (
          <div key={group.title} className="space-y-0.5">
            {(!sidebarCollapsed || mobile) && (
              <button
                type="button"
                onClick={() =>
                  setGroupOpenOverrides((prev) => ({
                    ...prev,
                    [group.title]: !isOpen,
                  }))
                }
                className="w-full px-3 py-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400 hover:text-[#D6A24C] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      GROUP_DOT_COLORS[group.title] || 'bg-[#D6A24C]'
                    )}
                  />
                  {group.title}
                </span>
                <ChevronDown
                  className={cn(
                    'h-3 w-3 transition-transform duration-200',
                    !isOpen && '-rotate-90'
                  )}
                />
              </button>
            )}
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden space-y-0.5 pt-0.5"
                >
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const badgeCount = item.badgeKey ? badgeCounts[item.badgeKey] ?? 0 : 0;
                    const isActive =
                      location.pathname === item.path ||
                      location.pathname.startsWith(`${item.path}/`);
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        title={sidebarCollapsed && !mobile ? item.label : undefined}
                        onClick={() => mobile && dispatch(setMobileSidebarOpen(false))}
                        className={cn(
                          'group relative flex items-center justify-between gap-2 px-3 py-2 text-[13px] font-medium transition-colors rounded-xl',
                          isActive
                            ? 'text-white'
                            : 'text-stone-300/85 hover:text-white hover:bg-white/[0.06]'
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={mobile ? 'admin-sidebar-active-mob' : 'admin-sidebar-active'}
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#BE5224] to-[#D46233] shadow-md shadow-[#BE5224]/30"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                          <Icon className="h-4 w-4 shrink-0" />
                          {(!sidebarCollapsed || mobile) && <span className="truncate">{item.label}</span>}
                        </span>
                        {(!sidebarCollapsed || mobile) && badgeCount > 0 && (
                          <span
                            className={cn(
                              'relative z-10 px-1.5 py-0.5 min-w-[20px] text-center rounded-full text-[10px] font-bold leading-none tabular-nums shadow-sm',
                              isActive
                                ? 'bg-[#D6A24C] text-[#08100D]'
                                : 'bg-gradient-to-r from-[#BE5224] to-[#D46233] text-white'
                            )}
                          >
                            {badgeCount}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );

  const renderSidebarFooter = (mobile: boolean) => {
    if (sidebarCollapsed && !mobile) {
      return (
        <div className="p-3 border-t border-white/10 flex justify-center">
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-2 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      );
    }

    return (
      <div className="p-3 border-t border-white/10">
        <div className="rounded-md bg-white/[0.04] border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-7 w-7 rounded-md bg-accent/20 text-accent border border-accent/30 text-[11px] font-semibold flex items-center justify-center shrink-0">
              {user?.fullName?.slice(0, 2).toUpperCase() || 'AD'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">{user?.fullName || 'Staff'}</p>
              <p className="text-[10px] text-white/50 truncate">
                {user?.roles?.[0] || 'Operator'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-1.5 rounded-md text-white/55 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col bg-gradient-to-b from-[#0C1512] via-[#12221B] to-[#08100D] text-white border-r border-white/10 transition-all duration-200 shrink-0 sticky top-0 h-screen shadow-xl shadow-[#08100D]/20',
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        <div className="h-14 px-3.5 flex items-center justify-between border-b border-white/10 shrink-0">
          <Link to="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#BE5224] via-[#D46233] to-[#D6A24C] text-white font-display font-bold flex items-center justify-center shrink-0 shadow-lg shadow-[#BE5224]/30">
              T
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="font-display font-semibold text-sm tracking-tight block leading-none truncate">
                  Travelinkedd
                </span>
                <span className="text-[9px] uppercase tracking-[0.16em] text-[#D6A24C]/85 block mt-0.5">
                  Admin Studio
                </span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => dispatch(toggleSidebarCollapsed())}
            aria-label="Toggle sidebar"
            className="p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        {renderSidebarLinks(false)}
        {renderSidebarFooter(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-xs"
            onClick={() => dispatch(setMobileSidebarOpen(false))}
          />
          <aside className="relative w-72 max-w-[85%] bg-gradient-to-b from-[#0C1512] via-[#12221B] to-[#08100D] text-white flex flex-col z-10 h-full shadow-2xl">
            <div className="h-14 px-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#BE5224] via-[#D46233] to-[#D6A24C] text-white font-display font-bold flex items-center justify-center shadow-lg shadow-[#BE5224]/30">
                  T
                </div>
                <span className="font-display font-semibold text-sm">Travelinkedd</span>
              </div>
              <button
                type="button"
                onClick={() => dispatch(setMobileSidebarOpen(false))}
                aria-label="Close navigation"
                className="p-1.5 rounded-md text-white/75 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarLinks(true)}
            {renderSidebarFooter(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white/88 backdrop-blur-md border-b border-line px-3 sm:px-5 lg:px-7 flex items-center justify-between gap-2.5 sticky top-0 z-30 shadow-[0_1px_12px_-6px_rgba(12,21,18,0.1)]">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => dispatch(setMobileSidebarOpen(true))}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-md text-ink hover:bg-ivory border border-line cursor-pointer shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="relative w-full max-w-sm h-9 px-3 rounded-lg bg-ivory/80 hover:bg-ivory border border-line flex items-center justify-between gap-2 text-xs text-muted hover:text-ink transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Search or jump to any task...</span>
              </span>
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium text-muted bg-surface border border-line rounded shrink-0">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div ref={rightActionsRef} className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {quickActions.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen((q) => !q);
                    setNotifOpen(false);
                    setProfileOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-md bg-primary text-white hover:bg-primary-deep text-xs font-medium transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Quick Create</span>
                  <ChevronDown className="h-3 w-3 opacity-80" />
                </button>
                <AnimatePresence>
                  {quickOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 mt-1.5 w-64 rounded-lg bg-surface border border-line shadow-lg py-1.5 z-40"
                    >
                      <p className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                        Fast Workflows
                      </p>
                      {quickActions.map((qa) => {
                        const Icon = qa.icon;
                        return (
                          <button
                            key={qa.to}
                            type="button"
                            onClick={() => {
                              setQuickOpen(false);
                              navigate(qa.to);
                            }}
                            className="w-full text-left px-3.5 py-2 hover:bg-ivory flex items-start gap-2.5 transition-colors cursor-pointer"
                          >
                            <div className="h-7 w-7 rounded-md bg-ivory border border-line text-primary flex items-center justify-center shrink-0 mt-0.5">
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-ink">{qa.label}</p>
                              <p className="text-[11px] text-muted">{qa.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <button
              type="button"
              onClick={async () => {
                setSyncingSite(true);
                const ok = await triggerWebsiteRevalidate();
                setSyncingSite(false);
                if (ok) toast.success('Live website synced with latest CMS & catalog changes.');
                else toast.info('Saved in backend. Start travelinkedd-next to sync live cache.');
              }}
              title="Sync CMS & catalog changes to live website"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-line bg-surface hover:border-primary text-xs font-medium text-ink transition-colors cursor-pointer"
            >
              <RefreshCw className={cn('h-3.5 w-3.5 text-primary', syncingSite && 'animate-spin')} />
              <span className="hidden md:inline">Sync Site</span>
            </button>

            <a
              href={getPublicWebsiteUrl()}
              target="_blank"
              rel="noopener noreferrer"
              title="Open Public Website"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-line bg-ivory hover:border-primary text-xs font-medium text-primary transition-colors"
            >
              <span className="hidden md:inline">Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((n) => !n);
                  setProfileOpen(false);
                  setQuickOpen(false);
                }}
                className="h-8 w-8 rounded-md border border-line bg-surface hover:border-primary/50 text-muted hover:text-ink flex items-center justify-center relative transition-colors cursor-pointer"
              >
                <Bell className="h-3.5 w-3.5" />
                {(notifRes?.data ?? []).length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-accent" />
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-1.5 w-72 sm:w-80 rounded-lg bg-surface border border-line shadow-lg py-1.5 z-40"
                  >
                    <div className="px-3.5 py-2 border-b border-line flex items-center justify-between">
                      <p className="text-xs font-semibold text-ink">Notification Center</p>
                      <Link
                        to="/cms"
                        onClick={() => setNotifOpen(false)}
                        className="text-[11px] font-medium text-primary hover:underline"
                      >
                        Templates
                      </Link>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-line">
                      {notifLoading || (notifFetching && !(notifRes?.data ?? []).length) ? (
                        <div className="p-3">
                          <ListRowsSkeleton rows={3} compact framed={false} />
                        </div>
                      ) : (notifRes?.data ?? []).length === 0 ? (
                        <p className="px-4 py-5 text-xs text-muted text-center">No recent notifications queued.</p>
                      ) : (
                        (notifRes?.data ?? []).slice(0, 6).map((n) => (
                          <div key={n.id} className="px-3.5 py-2 text-xs hover:bg-ivory/60 transition-colors">
                            <p className="font-medium text-ink truncate">{n.subject}</p>
                            <p className="text-muted mt-0.5">
                              {n.channel} → {n.recipient} ({n.status})
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                  setQuickOpen(false);
                }}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-md border border-line bg-surface hover:border-primary/50 transition-colors cursor-pointer"
              >
                <div className="h-6 w-6 rounded bg-primary text-white text-[11px] font-semibold flex items-center justify-center">
                  {user?.fullName?.slice(0, 2).toUpperCase() || 'AD'}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-ink leading-none">
                    {user?.fullName || 'Staff'}
                  </p>
                  <p className="text-[10px] text-muted mt-0.5">{user?.roles?.[0] || 'User'}</p>
                </div>
                <ChevronDown className="h-3 w-3 text-muted hidden sm:block" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-1.5 w-56 rounded-lg bg-surface border border-line shadow-lg py-1 z-40"
                  >
                    <div className="px-3.5 py-2 border-b border-line">
                      <p className="text-xs font-semibold text-ink truncate">{user?.fullName}</p>
                      <p className="text-[11px] text-muted truncate">{user?.email}</p>
                    </div>
                    <Link
                      to="/change-password"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-ink hover:bg-ivory transition-colors"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-muted" />
                      Change Password
                    </Link>
                    <Link
                      to="/sessions"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-ink hover:bg-ivory transition-colors"
                    >
                      <UserIcon className="h-3.5 w-3.5 text-muted" />
                      Active Sessions
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-danger hover:bg-danger/5 text-left transition-colors cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Suspense fallback={null}>
              <Outlet />
            </Suspense>
          </motion.div>
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
};
