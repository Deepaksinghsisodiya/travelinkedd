import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  FileCheck2,
  Globe,
  MessageSquareMore,
  Plus,
  SlidersHorizontal,
  TicketCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DashboardSkeleton, ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { PERMISSIONS } from '@/constants/permissions';
import { useAppSelector } from '@/redux/hooks';
import { useGetDashboardSummaryQuery, useGetSettingsQuery } from '@/redux/services/cmsOperationsSystemApi';
import { useGetDeparturesQuery, useGetExpeditionsQuery } from '@/redux/services/catalogApi';
import { useGetBookingsQuery, useGetEnquiriesQuery } from '@/redux/services/bookingFinanceApi';
import { BOOKING_STATUS_LABELS, ENQUIRY_STAGE_LABELS } from '@/types/bookingFinance';

export const DashboardPage: React.FC = () => {
  const user = useAppSelector((s) => s.auth.user);
  const permissions = user?.permissions ?? [];
  const [expeditionId, setExpeditionId] = useState('');
  const [currency, setCurrency] = useState('');
  const [chartMetric, setChartMetric] = useState<'bookingsCount' | 'collectedRevenue'>('bookingsCount');

  const canViewBookings = permissions.includes(PERMISSIONS.BOOKINGS_VIEW);
  const canViewEnquiries = permissions.includes(PERMISSIONS.ENQUIRIES_MANAGE);
  const canManageSettings = permissions.includes(PERMISSIONS.SETTINGS_MANAGE);

  const { data: expRes } = useGetExpeditionsQuery({ page: 1, pageSize: 100 });
  const { data: depRes, isLoading: depLoading } = useGetDeparturesQuery({ page: 1, pageSize: 6 });
  const { data: bookingsRes, isLoading: bookingsLoading } = useGetBookingsQuery({ page: 1, pageSize: 5 }, { skip: !canViewBookings });
  const { data: enquiriesRes, isLoading: enquiriesLoading } = useGetEnquiriesQuery({ page: 1, pageSize: 5 }, { skip: !canViewEnquiries });
  const { data: settingsRes } = useGetSettingsQuery({}, { skip: !canManageSettings });
  const { data, isLoading, isFetching: summaryFetching } = useGetDashboardSummaryQuery({
    expeditionId: expeditionId || undefined,
    currency: currency || undefined,
  });

  const summary = data?.data;
  const maxTopCount = Math.max(1, ...(summary?.topExpeditions.map((e) => e.bookingsCount) ?? [1]));

  const settingsMap = new Map<string, string>();
  for (const s of settingsRes?.data ?? []) {
    if (!s.isSecret) settingsMap.set(s.key, s.value);
  }
  const emailConfigured =
    settingsMap.get('EmailSendingEnabled') === 'true' && Boolean(settingsMap.get('SmtpHost')?.trim());
  const maintenanceActive = settingsMap.get('MaintenanceMode') === 'true';

  const attentionItems: Array<{ label: string; to: string; cta: string; tone: 'warning' | 'danger' | 'accent' }> = [];
  if (summary) {
    if (maintenanceActive) {
      attentionItems.push({ label: 'Website Maintenance Mode is currently ON', to: '/configuration', cta: 'Turn OFF', tone: 'danger' });
    }
    if (summary.newEnquiries > 0) {
      attentionItems.push({ label: `${summary.newEnquiries} new enquiry lead(s) waiting for reply`, to: '/enquiries', cta: 'Open CRM', tone: 'accent' });
    }
    if (summary.pendingBookings > 0) {
      attentionItems.push({ label: `${summary.pendingBookings} booking(s) pending confirmation`, to: '/bookings', cta: 'Review', tone: 'warning' });
    }
    if (summary.pendingDocuments > 0) {
      attentionItems.push({ label: `${summary.pendingDocuments} traveller document(s) pending review`, to: '/documents', cta: 'Verify', tone: 'warning' });
    }
    if (canManageSettings && !emailConfigured) {
      attentionItems.push({ label: 'Email service is paused — add SMTP to send auto-receipts', to: '/configuration?tab=email', cta: 'Setup Email', tone: 'warning' });
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={`Welcome back, ${user?.fullName || 'Administrator'}`}
        subtitle="Live travel operations cockpit — bookings, seat occupancy, CRM pipeline, and multi-currency collections."
        badge={
          <ATMBadge variant="primary" dot>
            {user?.roles?.[0] || 'Operations'}
          </ATMBadge>
        }
        breadcrumbs={[{ label: 'Overview' }, { label: 'Dashboard' }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-40 sm:w-44">
              <ATMSelectField
                value={expeditionId}
                onChange={(e) => setExpeditionId(e.target.value)}
                options={[
                  { value: '', label: 'All Expeditions' },
                  ...(expRes?.data ?? []).map((e) => ({ value: e.id, label: e.name })),
                ]}
              />
            </div>
            <div className="w-24 sm:w-28">
              <ATMSelectField
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                options={[
                  { value: '', label: 'All CCY' },
                  { value: 'INR', label: 'INR' },
                  { value: 'USD', label: 'USD' },
                ]}
              />
            </div>
            {permissions.includes(PERMISSIONS.BOOKINGS_CREATE) && (
              <Link
                to="/bookings?new=1"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary-deep transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                New Booking
              </Link>
            )}
          </div>
        }
      />

      {isLoading || !summary || (summaryFetching && !summary) ? (
        <DashboardSkeleton />
      ) : (
        <>
          {/* 4 Vibrant Color-Coded Animated KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                to: '/bookings',
                label: 'Total Bookings',
                value: summary.totalBookings,
                icon: TicketCheck,
                gradient: 'from-[#174233] to-[#235C48]',
                topBar: 'from-[#174233] via-[#235C48] to-[#D6A24C]',
                shadow: 'shadow-emerald-950/20',
                footer: (
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <ATMBadge variant="success" dot>{summary.confirmedBookings} Confirmed</ATMBadge>
                    <span>{summary.pendingBookings} Pending</span>
                  </div>
                ),
              },
              {
                to: '/enquiries',
                label: 'CRM & Travellers',
                value: summary.totalCustomers,
                icon: Users,
                gradient: 'from-[#BE5224] to-[#D96B38]',
                topBar: 'from-[#BE5224] via-[#D46233] to-[#D6A24C]',
                shadow: 'shadow-[#BE5224]/25',
                footer: (
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <ATMBadge variant="accent">{summary.newEnquiries} New Leads</ATMBadge>
                    <span>Active pipeline</span>
                  </div>
                ),
              },
              {
                to: '/departures',
                label: 'Upcoming Batches',
                value: summary.upcomingDepartures,
                icon: CalendarClock,
                gradient: 'from-[#B8862D] to-[#D6A24C]',
                topBar: 'from-[#B8862D] via-[#D6A24C] to-[#E5B964]',
                shadow: 'shadow-amber-900/20',
                footer: (
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <ATMBadge variant="warning">{summary.availableSeats} Open Seats</ATMBadge>
                    <span>Live inventory</span>
                  </div>
                ),
              },
              {
                to: '/documents',
                label: 'Pending Documents',
                value: summary.pendingDocuments,
                icon: FileCheck2,
                gradient: 'from-[#9E352B] to-[#C94B3E]',
                topBar: 'from-[#9E352B] via-[#C94B3E] to-[#BE5224]',
                shadow: 'shadow-red-900/20',
                footer: <p className="text-xs text-muted">Passport, visa &amp; waiver queue</p>,
              },
            ].map((kpi, idx) => {
              const Icon = kpi.icon;
              return (
                <motion.div
                  key={kpi.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -3 }}
                >
                  <Link
                    to={kpi.to}
                    className="saas-card saas-card-hover group relative overflow-hidden p-5 flex flex-col justify-between gap-3 h-full"
                  >
                    <span className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${kpi.topBar}`} />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                        {kpi.label}
                      </span>
                      <span
                        className={`h-9 w-9 rounded-xl bg-gradient-to-br ${kpi.gradient} text-white flex items-center justify-center shadow-md ${kpi.shadow} transition-transform duration-200 group-hover:scale-105`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                    </div>
                    <p className="text-3xl font-display font-bold text-ink tabular-nums">
                      {kpi.value}
                    </p>
                    {kpi.footer}
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Needs Your Attention Today Inbox */}
          <div className="saas-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink flex items-center gap-2">
                {attentionItems.length > 0 ? (
                  <AlertCircle className="h-4 w-4 text-accent" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-success" />
                )}
                Needs Your Attention Today
              </p>
              <span className="text-[11px] text-muted">
                {attentionItems.length > 0 ? `${attentionItems.length} action item(s)` : 'All clear'}
              </span>
            </div>
            {attentionItems.length === 0 ? (
              <p className="text-xs text-muted">
                All caught up — no pending bookings, unverified documents, or setup blockers right now.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {attentionItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                      item.tone === 'danger'
                        ? 'border-danger/35 bg-danger/[0.04] hover:bg-danger/[0.08]'
                        : item.tone === 'accent'
                          ? 'border-accent/30 bg-accent/[0.04] hover:bg-accent/[0.08]'
                          : 'border-line bg-ivory/60 hover:border-primary/40'
                    }`}
                  >
                    <span className="font-medium text-ink truncate">{item.label}</span>
                    <span className="font-semibold text-primary inline-flex items-center gap-1 shrink-0">
                      {item.cta}
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 6-Tile Fast Tasks Launchpad */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { to: '/bookings?new=1', label: 'New Booking', sub: 'Reserve seats', icon: TicketCheck, tile: 'from-[#174233] to-[#235C48]', show: permissions.includes(PERMISSIONS.BOOKINGS_CREATE) },
              { to: '/enquiries', label: 'CRM Leads', sub: 'Reply to enquiries', icon: MessageSquareMore, tile: 'from-[#BE5224] to-[#D96B38]', show: canViewEnquiries },
              { to: '/expeditions', label: 'Expeditions', sub: 'Edit itineraries', icon: Compass, tile: 'from-[#2D6A5F] to-[#3B8577]', show: permissions.includes(PERMISSIONS.EXPEDITIONS_VIEW) },
              { to: '/departures', label: 'Batches', sub: 'Dates & seats', icon: CalendarClock, tile: 'from-[#B8862D] to-[#D6A24C]', show: permissions.includes(PERMISSIONS.DEPARTURES_MANAGE) },
              { to: '/website-builder', label: 'Website Studio', sub: 'Hero & pages', icon: Globe, tile: 'from-[#0C1512] to-[#1F3A2F]', show: permissions.includes(PERMISSIONS.CMS_PUBLISH) },
              { to: '/configuration', label: 'Setup & Config', sub: 'ON/OFF switches', icon: SlidersHorizontal, tile: 'from-[#9E352B] to-[#BE5224]', show: canManageSettings },
            ]
              .filter((q) => q.show)
              .map((q) => {
                const Icon = q.icon;
                return (
                  <Link
                    key={q.to}
                    to={q.to}
                    className="saas-card saas-card-hover p-3.5 flex items-center gap-3 group"
                  >
                    <span
                      className={`h-9 w-9 rounded-xl bg-gradient-to-br ${q.tile} text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">{q.label}</p>
                      <p className="text-[10px] text-muted truncate">{q.sub}</p>
                    </div>
                  </Link>
                );
              })}
          </div>

          {/* Multi-Currency Collection Progress */}
          {summary.currencyFinancials.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {summary.currencyFinancials.map((f) => {
                const ratio =
                  f.bookedValue > 0
                    ? Math.min(100, Math.round((f.collectedRevenue / f.bookedValue) * 100))
                    : 0;
                return (
                  <div key={f.currency} className="saas-card p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                        {f.currency} Collection Ledger
                      </span>
                      <ATMBadge variant="primary">{ratio}% Collected</ATMBadge>
                    </div>
                    <p className="text-2xl font-display font-semibold text-ink tabular-nums">
                      {f.currency} {f.collectedRevenue.toLocaleString()}
                    </p>
                    <div className="h-2 rounded-full bg-[#EAE3D6] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#174233] to-[#2A755B] transition-all duration-500"
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 text-[11px] text-muted tabular-nums">
                      <span>Booked: {f.bookedValue.toLocaleString()}</span>
                      <span>Due: {f.outstandingBalance.toLocaleString()}</span>
                      <span>Refunded: {f.refundedAmount.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Analytics Row */}
          <div className="grid lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 saas-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold text-ink">Monthly Operations Trend</h3>
                </div>
                <div className="inline-flex rounded-md bg-ivory border border-line p-0.5">
                  <button
                    type="button"
                    onClick={() => setChartMetric('bookingsCount')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                      chartMetric === 'bookingsCount'
                        ? 'bg-surface text-ink border border-line'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    Bookings
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMetric('collectedRevenue')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                      chartMetric === 'collectedRevenue'
                        ? 'bg-surface text-ink border border-line'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    Collected Revenue
                  </button>
                </div>
              </div>

              {summary.monthlySeries.length === 0 ? (
                <div className="py-14 text-center text-xs text-muted">
                  No booking or collection series recorded yet. Create a booking or record a payment to populate charts.
                </div>
              ) : (
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={summary.monthlySeries}>
                      <defs>
                        <linearGradient id="tlkMetricGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#BE5224" stopOpacity={0.30} />
                          <stop offset="95%" stopColor="#BE5224" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2DAD0" vertical={false} />
                      <XAxis dataKey="month" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '0.75rem',
                          borderColor: '#E2DAD0',
                          boxShadow: '0 8px 24px -8px rgba(12,21,18,0.16)',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey={chartMetric}
                        name={chartMetric === 'bookingsCount' ? 'Bookings' : 'Collected Revenue'}
                        stroke="#BE5224"
                        strokeWidth={2.5}
                        fill="url(#tlkMetricGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="saas-card p-4 sm:p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-ink">Top Expeditions</h3>
                  <Link to="/expeditions" className="text-xs font-medium text-primary hover:underline">
                    Catalog →
                  </Link>
                </div>
                {summary.topExpeditions.length === 0 ? (
                  <p className="text-xs text-muted py-8 text-center">No expedition bookings yet.</p>
                ) : (
                  <div className="space-y-3">
                    {summary.topExpeditions.map((e) => {
                      const pct = Math.max(8, Math.round((e.bookingsCount / maxTopCount) * 100));
                      return (
                        <div key={e.expeditionName} className="space-y-1">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="font-medium text-ink truncate">{e.expeditionName}</span>
                            <span className="font-semibold text-primary tabular-nums shrink-0">
                              {e.bookingsCount}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#EAE3D6] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#BE5224] to-[#D6A24C] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <p className="text-[11px] text-muted pt-3.5 border-t border-line mt-4">
                Computed directly from non-cancelled bookings in backend storage.
              </p>
            </div>
          </div>

          {/* Live Operational Feeds */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Batch Seat Occupancy */}
            <div className="saas-card p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">Batch Seat Occupancy</h3>
                <Link to="/departures" className="text-xs font-medium text-primary hover:underline">
                  All Batches
                </Link>
              </div>
              {depLoading ? (
                <ListRowsSkeleton rows={4} compact framed={false} />
              ) : (depRes?.data ?? []).length === 0 ? (
                <p className="text-xs text-muted py-6 text-center">No scheduled departures yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {(depRes?.data ?? []).slice(0, 4).map((d) => {
                    const used = d.confirmedSeats + d.reservedSeats;
                    const fillPct = d.maxCapacity > 0 ? Math.min(100, Math.round((used / d.maxCapacity) * 100)) : 0;
                    return (
                      <Link
                        key={d.id}
                        to={`/operations?departureId=${d.id}`}
                        className="block p-3 rounded-lg border border-line bg-ivory/40 hover:border-primary/40 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-ink truncate">{d.departureName}</span>
                          <span className="text-primary font-semibold tabular-nums shrink-0">
                            {d.availableSeats} left
                          </span>
                        </div>
                        <p className="text-[11px] text-muted mt-0.5 truncate">{d.expeditionName}</p>
                        <div className="mt-2 h-1 rounded bg-surface border border-line overflow-hidden">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${fillPct}%` }}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Bookings */}
            <div className="saas-card p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">Recent Bookings</h3>
                <Link to="/bookings" className="text-xs font-medium text-primary hover:underline">
                  Manage All
                </Link>
              </div>
              {bookingsLoading ? (
                <ListRowsSkeleton rows={4} compact framed={false} />
              ) : (bookingsRes?.data ?? []).length === 0 ? (
                <p className="text-xs text-muted py-6 text-center">No recent bookings recorded.</p>
              ) : (
                <div className="space-y-2">
                  {(bookingsRes?.data ?? []).slice(0, 5).map((b) => (
                    <Link
                      key={b.id}
                      to={`/bookings?open=${b.id}`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-line hover:border-primary/40 hover:bg-ivory/40 transition-colors text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-ink truncate flex items-center gap-1">
                          {b.bookingReference}
                          <ArrowUpRight className="h-3 w-3 text-muted" />
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {b.customerName} • {b.expeditionName}
                        </p>
                      </div>
                      <ATMBadge variant="primary">{BOOKING_STATUS_LABELS[b.status]}</ATMBadge>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent CRM Leads */}
            <div className="saas-card p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">Incoming CRM Leads</h3>
                <Link to="/enquiries" className="text-xs font-medium text-primary hover:underline">
                  Open CRM
                </Link>
              </div>
              {enquiriesLoading ? (
                <ListRowsSkeleton rows={4} compact framed={false} />
              ) : (enquiriesRes?.data ?? []).length === 0 ? (
                <p className="text-xs text-muted py-6 text-center">No incoming enquiries logged yet.</p>
              ) : (
                <div className="space-y-2">
                  {(enquiriesRes?.data ?? []).slice(0, 5).map((e) => (
                    <Link
                      key={e.id}
                      to={`/enquiries?open=${e.id}`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-line hover:border-primary/40 hover:bg-ivory/40 transition-colors text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-ink truncate">{e.fullName}</p>
                        <p className="text-[11px] text-muted truncate">
                          {e.expeditionName || 'General Enquiry'} • {e.enquiryCode}
                        </p>
                      </div>
                      <ATMBadge variant={e.stage === 6 ? 'success' : 'accent'}>
                        {ENQUIRY_STAGE_LABELS[e.stage]}
                      </ATMBadge>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
