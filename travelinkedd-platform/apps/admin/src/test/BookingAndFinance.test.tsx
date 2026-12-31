import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/redux/slices/authSlice';
import uiReducer from '@/redux/slices/uiSlice';
import { baseApi } from '@/redux/services/baseApi';
import { couponSchema, manualPaymentSchema, refundRequestSchema } from '@/validations/bookingFinanceSchemas';
import { RefundsPage } from '@/features/finance/pages/RefundsPage';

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
          fullName: 'FinanceTester',
          email: 'finance@travelinkedd.com',
          mustChangePassword: false,
          roles: ['Finance Manager'],
          permissions,
        },
      },
    },
    middleware: (gdm) => gdm().concat(baseApi.middleware),
  });
}

describe('Phase 5 & 6 Schemas and Permissions', () => {
  it('validates positive coupon and manual payment values', async () => {
    await expect(
      couponSchema.validate({ code: 'ADV10', discountValue: 0, currency: 'INR' })
    ).rejects.toThrow(/Discount value must be positive/i);

    await expect(
      manualPaymentSchema.validate({ bookingId: 'b1', amount: -50, currency: 'INR', idempotencyKey: 'k1' })
    ).rejects.toThrow(/Amount must be greater than zero/i);

    await expect(
      refundRequestSchema.validate({ bookingId: 'b1', cancellationCharge: 0, requestedRefundAmount: 500, reason: '' })
    ).rejects.toThrow(/Reason is required/i);
  });

  it('shows Request Refund action only with bookings.cancel permission', () => {
    const allowedStore = makeStore(['payments.view', 'bookings.cancel']);
    const { unmount } = render(
      <Provider store={allowedStore}>
        <MemoryRouter>
          <RefundsPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByRole('button', { name: /request refund/i })).toBeInTheDocument();
    unmount();

    const readOnlyStore = makeStore(['payments.view']);
    render(
      <Provider store={readOnlyStore}>
        <MemoryRouter>
          <RefundsPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.queryByRole('button', { name: /request refund/i })).not.toBeInTheDocument();
  });
});
