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
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Compass,
  FileCheck2,
  Globe,
  MessageSquareMore,
  Plus,
  TicketCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { ATMSkeleton } from '@/components/atoms/ATMSkeleton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { PERMISSIONS } from '@/constants/permissions';
import { useAppSelector } from '@/redux/hooks';
import { useGetDashboardSummaryQuery } from '@/redux/services/cmsOperationsSystemApi';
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

  const { data: expRes } = useGetExpeditionsQuery({ page: 1, pageSize: 100 });
  const { data: depRes } = useGetDeparturesQuery({ page: 1, pageSize: 6 });
  const { data: bookingsRes } = useGetBookingsQuery({ page: 1, pageSize: 5 }, { skip: !canViewBookings });
  const { data: enquiriesRes } = useGetEnquiriesQuery({ page: 1, pageSize: 5 }, { skip: !canViewEnquiries });
  const { data, isLoading } = useGetDashboardSummaryQuery({
    expeditionId: expeditionId || undefined,
    currency: currency || undefined,
  });

  const summary = data?.data;
  const maxTopCount = Math.max(1, ...(summary?.topExpeditions.map((e) => e.bookingsCount) ?? [1]));

  return (
    <div className="space-y-6">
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
            <div className="w-48">
              <ATMSelectField
                value={expeditionId}
                onChange={(e) => setExpeditionId(e.target.value)}
                options={[
                  { value: '', label: 'All Expeditions' },
                  ...(expRes?.data ?? []).map((e) => ({ value: e.id, label: e.name })),
                ]}
              />
            </div>
            <div className="w-28">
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
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-deep shadow-xs transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                New Booking
              </Link>
            )}
          </div>
        }
      />

      {isLoading || !summary ? (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ATMSkeleton key={i} className="h-32 w-full rounded-2xl" />
            ))}
          </div>
          <ATMSkeleton className="h-72 w-full rounded-2xl" />
        </div>
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/bookings" className="saas-card saas-card-hover p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Total Bookings
                </span>
                <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <TicketCheck className="h-4 w-4" />
                </div>
              </div>
              <div>
                <p className="text-3xl font-display font-semibold text-ink tabular-nums">
                  {summary.totalBookings}
                </p>
                <div className="flex items-center gap-2 mt-1.5 text-xs text-muted">
                  <ATMBadge variant="success" dot>{summary.confirmedBookings} Confirmed</ATMBadge>
                  <span>• {summary.pendingBookings} Pending</span>
                </div>
              </div>
            </Link>

            <Link to="/enquiries" className="saas-card saas-card-hover p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  CRM &amp; Travellers
                </span>
                <div className="h-9 w-9 rounded-xl bg-accent/15 text-accent flex items-center justify-center">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <div>
                <p className="text-3xl font-display font-semibold text-ink tabular-nums">
                  {summary.totalCustomers}
                </p>
                <div className="flex items-center gap-2 mt-1.5 text-xs text-muted">
                  <ATMBadge variant="accent">{summary.newEnquiries} New Leads</ATMBadge>
                  <span>Active pipeline</span>
                </div>
              </div>
            </Link>

            <Link to="/departures" className="saas-card saas-card-hover p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Upcoming Batches
                </span>
                <div className="h-9 w-9 rounded-xl bg-info/10 text-info flex items-center justify-center">
                  <CalendarClock className="h-4 w-4" />
                </div>
              </div>
              <div>
                <p className="text-3xl font-display font-semibold text-ink tabular-nums">
                  {summary.upcomingDepartures}
                </p>
                <div className="flex items-center gap-2 mt-1.5 text-xs text-muted">
                  <ATMBadge variant="info">{summary.availableSeats} Open Seats</ATMBadge>
                  <span>Live inventory</span>
                </div>
              </div>
            </Link>

            <Link to="/documents" className="saas-card saas-card-hover p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Pending Documents
                </span>
                <div className="h-9 w-9 rounded-xl bg-warning/15 text-[#9A6700] flex items-center justify-center">
                  <FileCheck2 className="h-4 w-4" />
                </div>
              </div>
              <div>
                <p className="text-3xl font-display font-semibold text-ink tabular-nums">
                  {summary.pendingDocuments}
                </p>
                <p className="text-xs text-muted mt-1.5">
                  Passport, visa &amp; waiver compliance queue
                </p>
              </div>
            </Link>
          </div>

          {/* Executive Shortcuts */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                to: '/website-builder',
                title: 'Website Studio',
                desc: 'Edit Hero, Nav, About & Legal live',
                icon: Globe,
              },
              {
                to: '/expeditions',
                title: 'Expeditions & Itineraries',
                desc: 'Manage routes, days & highlights',
                icon: Compass,
              },
              {
                to: '/departures',
                title: 'Batch Departures',
                desc: 'Update schedules & seat capacity',
                icon: CalendarClock,
              },
              {
                to: '/enquiries',
                title: 'CRM & Leads',
                desc: 'Track enquiries & convert bookings',
                icon: MessageSquareMore,
              },
            ].map((q) => {
              const Icon = q.icon;
              return (
                <Link
                  key={q.to}
                  to={q.to}
                  className="group saas-card saas-card-hover p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-xl bg-ivory border border-line text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">{q.title}</p>
                      <p className="text-[11px] text-muted truncate">{q.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted group-hover:text-primary shrink-0 transition-transform group-hover:translate-x-0.5" />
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
                  <div key={f.currency} className="saas-card p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                        {f.currency} Collection Ledger
                      </span>
                      <ATMBadge variant="primary">{ratio}% Collected</ATMBadge>
                    </div>
                    <p className="text-2xl font-display font-semibold text-ink tabular-nums">
                      {f.currency} {f.collectedRevenue.toLocaleString()}
                    </p>
                    <div className="h-2 rounded-full bg-ivory overflow-hidden border border-line">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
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
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 saas-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold text-ink">Monthly Operations Trend</h3>
                </div>
                <div className="inline-flex rounded-xl bg-ivory border border-line p-1">
                  <button
                    type="button"
                    onClick={() => setChartMetric('bookingsCount')}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                      chartMetric === 'bookingsCount'
                        ? 'bg-surface text-ink shadow-2xs'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    Bookings
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMetric('collectedRevenue')}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                      chartMetric === 'collectedRevenue'
                        ? 'bg-surface text-ink shadow-2xs'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    Collected Revenue
                  </button>
                </div>
              </div>

              {summary.monthlySeries.length === 0 ? (
                <div className="py-16 text-center text-xs text-muted">
                  No booking or collection series recorded yet. Create a booking or record a payment to populate charts.
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={summary.monthlySeries}>
                      <defs>
                        <linearGradient id="tlkMetricGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#245C45" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#245C45" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E3E8E3" vertical={false} />
                      <XAxis dataKey="month" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '0.75rem',
                          borderColor: '#E3E8E3',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey={chartMetric}
                        name={chartMetric === 'bookingsCount' ? 'Bookings' : 'Collected Revenue'}
                        stroke="#245C45"
                        strokeWidth={2.5}
                        fill="url(#tlkMetricGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="saas-card p-5 sm:p-6 flex flex-col justify-between">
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
                  <div className="space-y-3.5">
                    {summary.topExpeditions.map((e) => {
                      const pct = Math.max(8, Math.round((e.bookingsCount / maxTopCount) * 100));
                      return (
                        <div key={e.expeditionName} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="font-medium text-ink truncate">{e.expeditionName}</span>
                            <span className="font-semibold text-primary tabular-nums shrink-0">
                              {e.bookingsCount}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-ivory overflow-hidden">
                            <div
                              className="h-full rounded-full bg-accent transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <p className="text-[11px] text-muted pt-4 border-t border-line mt-4">
                Computed directly from non-cancelled bookings in backend storage.
              </p>
            </div>
          </div>

          {/* Live Operational Feeds */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Batch Seat Occupancy */}
            <div className="saas-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">Batch Seat Occupancy</h3>
                <Link to="/departures" className="text-xs font-medium text-primary hover:underline">
                  All Batches
                </Link>
              </div>
              {(depRes?.data ?? []).length === 0 ? (
                <p className="text-xs text-muted py-6 text-center">No scheduled departures yet.</p>
              ) : (
                <div className="space-y-3">
                  {(depRes?.data ?? []).slice(0, 4).map((d) => {
                    const used = d.confirmedSeats + d.reservedSeats;
                    const fillPct = d.maxCapacity > 0 ? Math.min(100, Math.round((used / d.maxCapacity) * 100)) : 0;
                    return (
                      <Link
                        key={d.id}
                        to={`/operations?departureId=${d.id}`}
                        className="block p-3 rounded-xl border border-line bg-ivory/40 hover:border-primary/40 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-ink truncate">{d.departureName}</span>
                          <span className="text-primary font-semibold tabular-nums shrink-0">
                            {d.availableSeats} left
                          </span>
                        </div>
                        <p className="text-[11px] text-muted mt-0.5 truncate">{d.expeditionName}</p>
                        <div className="mt-2 h-1.5 rounded-full bg-surface border border-line overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary"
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
            <div className="saas-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">Recent Bookings</h3>
                <Link to="/bookings" className="text-xs font-medium text-primary hover:underline">
                  Manage All
                </Link>
              </div>
              {(bookingsRes?.data ?? []).length === 0 ? (
                <p className="text-xs text-muted py-6 text-center">No recent bookings recorded.</p>
              ) : (
                <div className="space-y-2.5">
                  {(bookingsRes?.data ?? []).slice(0, 5).map((b) => (
                    <Link
                      key={b.id}
                      to={`/bookings?open=${b.id}`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-line hover:border-primary/40 hover:bg-ivory/40 transition-colors text-xs"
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
            <div className="saas-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">Incoming CRM Leads</h3>
                <Link to="/enquiries" className="text-xs font-medium text-primary hover:underline">
                  Open CRM
                </Link>
              </div>
              {(enquiriesRes?.data ?? []).length === 0 ? (
                <p className="text-xs text-muted py-6 text-center">No incoming enquiries logged yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {(enquiriesRes?.data ?? []).slice(0, 5).map((e) => (
                    <Link
                      key={e.id}
                      to={`/enquiries?open=${e.id}`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-line hover:border-primary/40 hover:bg-ivory/40 transition-colors text-xs"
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
