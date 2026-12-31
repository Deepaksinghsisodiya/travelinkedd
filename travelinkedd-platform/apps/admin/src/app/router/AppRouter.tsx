import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from '@/app/guards/RouteGuards';
import { AuthLayout } from '@/layouts/AuthLayout/AuthLayout';
import { AdminLayout } from '@/layouts/AdminLayout/AdminLayout';
import { ATMSkeleton } from '@/components/atoms/ATMSkeleton';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { ChangePasswordPage } from '@/features/auth/pages/ChangePasswordPage';
import { SessionsPage } from '@/features/auth/pages/SessionsPage';

const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const UsersAndRolesPage = lazy(() => import('@/features/users/pages/UsersAndRolesPage').then((m) => ({ default: m.UsersAndRolesPage })));
const DestinationsPage = lazy(() => import('@/features/catalog/pages/DestinationsPage').then((m) => ({ default: m.DestinationsPage })));
const CategoriesPage = lazy(() => import('@/features/catalog/pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })));
const ExpeditionsPage = lazy(() => import('@/features/catalog/pages/ExpeditionsPage').then((m) => ({ default: m.ExpeditionsPage })));
const DeparturesPage = lazy(() => import('@/features/catalog/pages/DeparturesPage').then((m) => ({ default: m.DeparturesPage })));
const CustomersPage = lazy(() => import('@/features/bookings/pages/CustomersPage').then((m) => ({ default: m.CustomersPage })));
const EnquiriesPage = lazy(() => import('@/features/bookings/pages/EnquiriesPage').then((m) => ({ default: m.EnquiriesPage })));
const BookingsPage = lazy(() => import('@/features/bookings/pages/BookingsPage').then((m) => ({ default: m.BookingsPage })));
const PricingPage = lazy(() => import('@/features/finance/pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const CouponsPage = lazy(() => import('@/features/finance/pages/CouponsPage').then((m) => ({ default: m.CouponsPage })));
const PaymentsPage = lazy(() => import('@/features/finance/pages/PaymentsPage').then((m) => ({ default: m.PaymentsPage })));
const RefundsPage = lazy(() => import('@/features/finance/pages/RefundsPage').then((m) => ({ default: m.RefundsPage })));
const CmsPage = lazy(() => import('@/features/cms/pages/CmsPage').then((m) => ({ default: m.CmsPage })));
const WebsiteBuilderPage = lazy(() => import('@/features/cms/pages/WebsiteBuilderPage').then((m) => ({ default: m.WebsiteBuilderPage })));
const MediaLibraryPage = lazy(() => import('@/features/cms/pages/MediaLibraryPage').then((m) => ({ default: m.MediaLibraryPage })));
const TeamPage = lazy(() => import('@/features/operations/pages/TeamPage').then((m) => ({ default: m.TeamPage })));
const OperationsPage = lazy(() => import('@/features/operations/pages/OperationsPage').then((m) => ({ default: m.OperationsPage })));
const DocumentsPage = lazy(() => import('@/features/operations/pages/DocumentsPage').then((m) => ({ default: m.DocumentsPage })));
const ReportsPage = lazy(() => import('@/features/system/pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const AuditLogsPage = lazy(() => import('@/features/system/pages/AuditLogsPage').then((m) => ({ default: m.AuditLogsPage })));
const SettingsPage = lazy(() => import('@/features/system/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const PlatformConfigPage = lazy(() => import('@/features/system/pages/PlatformConfigPage').then((m) => ({ default: m.PlatformConfigPage })));

const RouteFallback = () => (
  <div className="space-y-4">
    <ATMSkeleton className="h-12 w-64" />
    <ATMSkeleton className="h-64 w-full" />
  </div>
);

export const AppRouter: React.FC = () => (
  <BrowserRouter>
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/change-password" element={<ChangePasswordPage />} />
            <Route path="/sessions" element={<SessionsPage />} />

            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/expeditions" element={<ExpeditionsPage />} />
            <Route path="/departures" element={<DeparturesPage />} />
            <Route path="/users" element={<UsersAndRolesPage />} />

            <Route path="/enquiries" element={<EnquiriesPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/coupons" element={<CouponsPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/refunds" element={<RefundsPage />} />

            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/operations" element={<OperationsPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/website-builder" element={<WebsiteBuilderPage />} />
            <Route path="/cms" element={<CmsPage />} />
            <Route path="/media" element={<MediaLibraryPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/audit-logs" element={<AuditLogsPage />} />
            <Route path="/configuration" element={<PlatformConfigPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);
