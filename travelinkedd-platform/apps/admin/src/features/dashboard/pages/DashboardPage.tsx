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
  Plus,
  TrendingUp,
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

      {isLoading || !summary ? (
        <div className="space-y-5">
          <ATMSkeleton className="h-28 w-full rounded-lg" />
          <ATMSkeleton className="h-72 w-full rounded-lg" />
        </div>
      ) : (
        <>
          {/* Unified 4-Column Executive Metrics Ledger */}
          <div className="saas-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line overflow-hidden">
            <Link
              to="/bookings"
              className="group p-4 sm:p-5 hover:bg-ivory/60 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted">
                <span>Total Bookings</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 group-hover:text-primary transition-opacity" />
              </div>
              <p className="text-2xl sm:text-3xl font-display font-semibold text-ink tabular-nums">
                {summary.totalBookings}
              </p>
              <div className="flex items-center gap-2 text-xs text-muted">
                <ATMBadge variant="success" dot>{summary.confirmedBookings} Confirmed</ATMBadge>
                <span>{summary.pendingBookings} Pending</span>
              </div>
            </Link>

            <Link
              to="/enquiries"
              className="group p-4 sm:p-5 hover:bg-ivory/60 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted">
                <span>CRM &amp; Travellers</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 group-hover:text-primary transition-opacity" />
              </div>
              <p className="text-2xl sm:text-3xl font-display font-semibold text-ink tabular-nums">
                {summary.totalCustomers}
              </p>
              <div className="flex items-center gap-2 text-xs text-muted">
                <ATMBadge variant="accent">{summary.newEnquiries} New Leads</ATMBadge>
                <span>Active pipeline</span>
              </div>
            </Link>

            <Link
              to="/departures"
              className="group p-4 sm:p-5 hover:bg-ivory/60 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted">
                <span>Upcoming Batches</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 group-hover:text-primary transition-opacity" />
              </div>
              <p className="text-2xl sm:text-3xl font-display font-semibold text-ink tabular-nums">
                {summary.upcomingDepartures}
              </p>
              <div className="flex items-center gap-2 text-xs text-muted">
                <ATMBadge variant="info">{summary.availableSeats} Open Seats</ATMBadge>
                <span>Live inventory</span>
              </div>
            </Link>

            <Link
              to="/documents"
              className="group p-4 sm:p-5 hover:bg-ivory/60 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted">
                <span>Pending Documents</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 group-hover:text-primary transition-opacity" />
              </div>
              <p className="text-2xl sm:text-3xl font-display font-semibold text-ink tabular-nums">
                {summary.pendingDocuments}
              </p>
              <p className="text-xs text-muted">Passport, visa &amp; waiver queue</p>
            </Link>
          </div>

          {/* Compact Workspace Quick Links Strip */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { to: '/website-builder', label: 'Website Studio' },
              { to: '/expeditions', label: 'Expeditions & Itineraries' },
              { to: '/departures', label: 'Batch Departures' },
              { to: '/enquiries', label: 'CRM & Leads' },
            ].map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface border border-line hover:border-primary/50 text-xs font-medium text-ink transition-colors"
              >
                <span>{q.label}</span>
                <ArrowRight className="h-3 w-3 text-muted" />
              </Link>
            ))}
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
                    <div className="h-1.5 rounded bg-ivory overflow-hidden border border-line">
                      <div
                        className="h-full bg-primary transition-all duration-500"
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
                          <stop offset="5%" stopColor="#1B4D3E" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#1B4D3E" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E0" vertical={false} />
                      <XAxis dataKey="month" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '0.5rem',
                          borderColor: '#E4E4E0',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey={chartMetric}
                        name={chartMetric === 'bookingsCount' ? 'Bookings' : 'Collected Revenue'}
                        stroke="#1B4D3E"
                        strokeWidth={2}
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
                          <div className="h-1.5 rounded bg-ivory overflow-hidden">
                            <div
                              className="h-full bg-accent transition-all duration-500"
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
              {(depRes?.data ?? []).length === 0 ? (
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
              {(bookingsRes?.data ?? []).length === 0 ? (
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
              {(enquiriesRes?.data ?? []).length === 0 ? (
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
