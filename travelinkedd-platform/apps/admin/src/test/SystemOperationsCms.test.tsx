import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/redux/slices/authSlice';
import uiReducer from '@/redux/slices/uiSlice';
import { baseApi } from '@/redux/services/baseApi';
import { SettingsPage } from '@/features/system/pages/SettingsPage';
import { PlatformConfigPage } from '@/features/system/pages/PlatformConfigPage';
import { CommandPalette } from '@/components/shared/CommandPalette';
import { ReportsPage } from '@/features/system/pages/ReportsPage';
import { MediaLibraryPage } from '@/features/cms/pages/MediaLibraryPage';
import { AuditLogsPage } from '@/features/system/pages/AuditLogsPage';
import { BookingsPage } from '@/features/bookings/pages/BookingsPage';
import { PaymentsPage } from '@/features/finance/pages/PaymentsPage';
import { WebsiteBuilderPage } from '@/features/cms/pages/WebsiteBuilderPage';
import { CmsPage } from '@/features/cms/pages/CmsPage';
import { CustomersPage } from '@/features/bookings/pages/CustomersPage';

function makeStore(permissions: string[]) {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: authReducer,
      ui: uiReducer,
    },
    preloadedState: {
      auth: {
        accessToken: 'jwt-test',
        initialized: true,
        user: {
          id: 'u1',
          fullName: 'Super Tester',
          email: 'super@travelinkedd.com',
          mustChangePassword: false,
          roles: ['Super Admin'],
          permissions,
        },
      },
    },
    middleware: (gdm) => gdm().concat(baseApi.middleware),
  });
}

describe('Phase 7-9 CMS, Operations, Reports & Settings', () => {
  it('renders Media Library dropzone cleanly', () => {
    const store = makeStore(['cms.publish']);
    render(
      <Provider store={store}>
        <MemoryRouter>
          <MediaLibraryPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByText(/Drag & drop expedition images/i)).toBeInTheDocument();
  });

  it('renders Reports export buttons and CSV Bulk Import panel', () => {
    const store = makeStore(['reports.export', 'bookings.create']);
    render(
      <Provider store={store}>
        <MemoryRouter>
          <ReportsPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByRole('button', { name: 'CSV' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Excel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'PDF' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Customer CSV Import/i })).toBeInTheDocument();
  });

  it('renders all System Settings section tabs including Payment Methods & Email Control Center', () => {
    const store = makeStore(['settings.manage']);
    render(
      <Provider store={store}>
        <MemoryRouter>
          <SettingsPage />
        </MemoryRouter>
      </Provider>
    );
    for (const sec of [
      'General',
      'Payment Methods',
      'Email & Notifications',
      'Business',
      'Financial',
      'Communication',
      'Storage',
      'Security',
    ]) {
      expect(screen.getByRole('button', { name: sec })).toBeInTheDocument();
    }
  });

  it('renders AuditLogsPage filter and Bookings/Payments action views cleanly', () => {
    const store = makeStore(['bookings.view', 'bookings.create', 'payments.view', 'payments.record', 'auditlogs.view']);
    const { rerender } = render(
      <Provider store={store}>
        <MemoryRouter>
          <AuditLogsPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByRole('heading', { name: 'Audit Logs' })).toBeInTheDocument();

    rerender(
      <Provider store={store}>
        <MemoryRouter>
          <BookingsPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByRole('heading', { name: 'Bookings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /new manual booking/i })).toBeInTheDocument();

    rerender(
      <Provider store={store}>
        <MemoryRouter>
          <PaymentsPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByRole('heading', { name: 'Payments & Invoices' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /record bank transfer/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /invoices/i })).toBeInTheDocument();
  });

  it('renders editorial CMS types without redundant Redirect option and renders Customers Newsletter tab', () => {
    const store = makeStore(['cms.publish', 'customers.view']);
    const { rerender } = render(
      <Provider store={store}>
        <MemoryRouter>
          <CmsPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByRole('button', { name: /Journal \/ Blogs/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Redirects/i })).not.toBeInTheDocument();

    rerender(
      <Provider store={store}>
        <MemoryRouter>
          <CustomersPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByRole('button', { name: 'Newsletter Subscribers' })).toBeInTheDocument();
  });

  it('renders Website Studio & Live Customizer with all 6 configuration tabs', async () => {
    const store = makeStore(['cms.publish', 'settings.manage']);
    render(
      <Provider store={store}>
        <MemoryRouter>
          <WebsiteBuilderPage />
        </MemoryRouter>
      </Provider>
    );
    expect(await screen.findByRole('heading', { name: 'Website Studio & Live Customizer' })).toBeInTheDocument();
    for (const label of [
      'Brand, Contact & Social',
      'Hero & Homepage Sections',
      'Navbar & Mega-Menu',
      'About, Founder & Legal',
      'Photography & Glimpses',
      'Sections & Toggles',
    ]) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
    }
  });

  it('renders dedicated Platform Setup & Configuration page with all 5 tabs', async () => {
    const store = makeStore(['settings.manage']);
    render(
      <Provider store={store}>
        <MemoryRouter>
          <PlatformConfigPage />
        </MemoryRouter>
      </Provider>
    );
    expect(await screen.findByRole('heading', { name: 'Platform Setup & Configuration' })).toBeInTheDocument();
    for (const label of [
      'Overview & Quick Switches',
      'Brand & Contact',
      'Website UI (ON/OFF)',
      'Payment Methods',
      'Email Service',
    ]) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
    }
  });

  it('renders CommandPalette quick actions and search input when open', () => {
    const store = makeStore(['settings.manage', 'bookings.create', 'cms.publish']);
    render(
      <Provider store={store}>
        <MemoryRouter>
          <CommandPalette open onClose={() => {}} />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByRole('dialog', { name: 'Command Palette' })).toBeInTheDocument();
    expect(screen.getByText('New Manual Booking')).toBeInTheDocument();
    expect(screen.getByText('Configure Payment Methods')).toBeInTheDocument();
    expect(screen.getByText('Configure Email Service & Alerts')).toBeInTheDocument();
  });
});
