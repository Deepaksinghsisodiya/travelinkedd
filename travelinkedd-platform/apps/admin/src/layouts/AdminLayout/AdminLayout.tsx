import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Globe,
  KeyRound,
  LogOut,
  Menu,
  MessageSquareMore,
  Plus,
  RefreshCw,
  Search,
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
  setGlobalSearch,
  setMobileSidebarOpen,
  toggleSidebarCollapsed,
} from '@/redux/slices/uiSlice';
import { useLogoutMutation } from '@/redux/services/authApi';
import {
  useGetNotificationHistoryQuery,
  useGlobalSearchQuery,
} from '@/redux/services/cmsOperationsSystemApi';
import { cn } from '@/utils/cn';
import { getPublicWebsiteUrl, triggerWebsiteRevalidate } from '@/utils/websiteSync';

export const AdminLayout: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((s) => s.auth);
  const { sidebarCollapsed, mobileSidebarOpen, globalSearch } = useAppSelector((s) => s.ui);
  const [logout] = useLogoutMutation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [syncingSite, setSyncingSite] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const rightActionsRef = useRef<HTMLDivElement>(null);

  const trimmedSearch = globalSearch.trim();
  const { data: searchRes } = useGlobalSearchQuery(trimmedSearch, { skip: trimmedSearch.length < 2 });
  const { data: notifRes } = useGetNotificationHistoryQuery(undefined, { skip: !notifOpen });

  const permissions = user?.permissions ?? [];
  const hasPermission = (p?: string) => !p || permissions.includes(p);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (e.key === 'Escape') {
        setProfileOpen(false);
        setNotifOpen(false);
        setQuickOpen(false);
        setSearchFocused(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchBoxRef.current && !searchBoxRef.current.contains(target)) {
        setSearchFocused(false);
      }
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
  ].filter((q) => hasPermission(q.permission));

  const renderSidebarLinks = (mobile: boolean) => (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {adminNavGroups.map((group) => {
        const visibleItems = group.items.filter(
          (item) => !item.permission || permissions.includes(item.permission)
        );
        if (visibleItems.length === 0) return null;

        return (
          <div key={group.title} className="space-y-1">
            {(!sidebarCollapsed || mobile) && (
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40 mb-1.5">
                {group.title}
              </p>
            )}
            {visibleItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={sidebarCollapsed && !mobile ? item.label : undefined}
                  onClick={() => mobile && dispatch(setMobileSidebarOpen(false))}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150',
                      isActive
                        ? 'bg-accent text-white shadow-md shadow-black/20'
                        : 'text-white/70 hover:text-white hover:bg-white/[0.07]'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0 opacity-90" />
                  {(!sidebarCollapsed || mobile) && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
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
            className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      );
    }

    return (
      <div className="p-3 border-t border-white/10">
        <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-accent/20 text-accent border border-accent/30 text-xs font-semibold flex items-center justify-center shrink-0">
              {user?.fullName?.slice(0, 2).toUpperCase() || 'AD'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.fullName || 'Staff'}</p>
              <p className="text-[10px] text-white/55 truncate flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-success inline-block shrink-0" />
                {user?.roles?.[0] || 'Operator'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-1.5 rounded-lg text-white/55 hover:text-white hover:bg-white/10 transition-colors shrink-0"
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
          'hidden lg:flex flex-col bg-gradient-to-b from-[#133528] via-[#102B20] to-[#0B1E17] text-white border-r border-white/10 transition-all duration-200 shrink-0 sticky top-0 h-screen',
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <Link to="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-accent shadow-md shadow-black/25 flex items-center justify-center shrink-0">
              <Compass className="h-5 w-5 text-white" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="font-display font-semibold text-sm tracking-tight block leading-none truncate">
                  Travelinkedd
                </span>
                <span className="text-[9px] uppercase tracking-[0.18em] text-white/50 block mt-1">
                  Operations OS
                </span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => dispatch(toggleSidebarCollapsed())}
            aria-label="Toggle sidebar"
            className="p-1.5 rounded-lg text-white/65 hover:text-white hover:bg-white/10 transition-colors"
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
            className="fixed inset-0 bg-ink/55 backdrop-blur-xs"
            onClick={() => dispatch(setMobileSidebarOpen(false))}
          />
          <aside className="relative w-72 max-w-[85%] bg-gradient-to-b from-[#133528] to-[#0B1E17] text-white flex flex-col z-10 h-full shadow-2xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
                  <Compass className="h-4 w-4 text-white" />
                </div>
                <span className="font-display font-semibold text-base">Travelinkedd</span>
              </div>
              <button
                type="button"
                onClick={() => dispatch(setMobileSidebarOpen(false))}
                aria-label="Close navigation"
                className="p-1.5 rounded-lg text-white/75 hover:text-white"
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
        <header className="h-16 bg-surface/90 backdrop-blur-md border-b border-line px-4 lg:px-8 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => dispatch(setMobileSidebarOpen(true))}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-xl text-ink hover:bg-ivory border border-line"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div ref={searchBoxRef} className="relative w-full max-w-sm">
              <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={globalSearch}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  dispatch(setGlobalSearch(e.target.value));
                  setSearchFocused(true);
                }}
                placeholder="Search TLK ref, rider, expedition..."
                className="w-full h-9 pl-9 pr-14 rounded-xl bg-ivory/80 border border-line text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:bg-surface focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium text-muted bg-surface border border-line rounded-md absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                Ctrl K
              </kbd>

              {searchFocused && trimmedSearch.length >= 2 && (searchRes?.data?.length ?? 0) > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-surface border border-line shadow-2xl py-2 z-50 max-h-80 overflow-y-auto">
                  <p className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Quick Jump Results
                  </p>
                  {searchRes!.data.map((hit) => (
                    <button
                      key={`${hit.module}-${hit.id}`}
                      type="button"
                      onClick={() => {
                        dispatch(setGlobalSearch(''));
                        setSearchFocused(false);
                        navigate(hit.route);
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-ivory flex items-center justify-between gap-2 text-xs transition-colors"
                    >
                      <span className="truncate">
                        <span className="font-semibold text-ink">{hit.title}</span>{' '}
                        <span className="text-muted">• {hit.subtitle}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold uppercase shrink-0">
                        {hit.module}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div ref={rightActionsRef} className="flex items-center gap-2">
            {quickActions.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen((q) => !q);
                    setNotifOpen(false);
                    setProfileOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-primary text-white hover:bg-primary-deep text-xs font-medium shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Quick Create</span>
                  <ChevronDown className="h-3 w-3 opacity-80" />
                </button>
                {quickOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-surface border border-line shadow-2xl py-2 z-40">
                    <p className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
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
                          className="w-full text-left px-4 py-2.5 hover:bg-ivory flex items-start gap-3 transition-colors"
                        >
                          <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-ink">{qa.label}</p>
                            <p className="text-[11px] text-muted">{qa.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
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
              className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl border border-line bg-ivory/70 hover:border-primary text-xs font-medium text-ink transition-colors cursor-pointer"
            >
              <RefreshCw className={cn('h-3.5 w-3.5 text-primary', syncingSite && 'animate-spin')} />
              <span className="hidden md:inline">Sync Site</span>
            </button>

            <a
              href={getPublicWebsiteUrl()}
              target="_blank"
              rel="noopener noreferrer"
              title="Open Public Website"
              className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl bg-primary/10 hover:bg-primary/15 text-xs font-semibold text-primary transition-colors"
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
                className="h-9 w-9 rounded-xl border border-line bg-surface hover:border-primary/50 text-muted hover:text-ink flex items-center justify-center relative transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent ring-2 ring-surface" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-surface border border-line shadow-2xl py-2 z-40">
                  <div className="px-4 py-2 border-b border-line flex items-center justify-between">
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
                    {(notifRes?.data ?? []).length === 0 ? (
                      <p className="px-4 py-5 text-xs text-muted text-center">No recent notifications queued.</p>
                    ) : (
                      (notifRes?.data ?? []).slice(0, 6).map((n) => (
                        <div key={n.id} className="px-4 py-2.5 text-xs hover:bg-ivory/50 transition-colors">
                          <p className="font-medium text-ink truncate">{n.subject}</p>
                          <p className="text-muted mt-0.5">
                            {n.channel} → {n.recipient} ({n.status})
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                  setQuickOpen(false);
                }}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-line bg-surface hover:border-primary/50 transition-colors cursor-pointer"
              >
                <div className="h-7 w-7 rounded-lg bg-primary text-white text-xs font-semibold flex items-center justify-center">
                  {user?.fullName?.slice(0, 2).toUpperCase() || 'AD'}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-ink leading-none">
                    {user?.fullName || 'Staff'}
                  </p>
                  <p className="text-[10px] text-muted mt-0.5">{user?.roles?.[0] || 'User'}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-muted hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-surface border border-line shadow-2xl py-1.5 z-40">
                  <div className="px-4 py-2.5 border-b border-line">
                    <p className="text-xs font-semibold text-ink truncate">{user?.fullName}</p>
                    <p className="text-[11px] text-muted truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/change-password"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-ink hover:bg-ivory transition-colors"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-muted" />
                    Change Password
                  </Link>
                  <Link
                    to="/sessions"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-ink hover:bg-ivory transition-colors"
                  >
                    <UserIcon className="h-3.5 w-3.5 text-muted" />
                    Active Sessions
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-danger hover:bg-danger/5 text-left transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
