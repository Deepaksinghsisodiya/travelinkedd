import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/redux/slices/authSlice';
import uiReducer from '@/redux/slices/uiSlice';
import { baseApi } from '@/redux/services/baseApi';
import { departureSchema, expeditionSchema } from '@/validations/catalogSchemas';
import { DestinationsPage } from '@/features/catalog/pages/DestinationsPage';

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
          fullName: 'Tester',
          email: 'tester@travelinkedd.com',
          mustChangePassword: false,
          roles: ['Tester'],
          permissions,
        },
      },
    },
    middleware: (gdm) => gdm().concat(baseApi.middleware),
  });
}

describe('Phase 4 Catalog Validations & Permission UI', () => {
  it('validates expedition min/max participant constraints via Yup', async () => {
    await expect(
      expeditionSchema.validate({
        name: 'Kyrgyzstan',
        slug: 'kyrgyzstan',
        categoryId: 'c1',
        destinationId: 'd1',
        durationDays: 9,
        durationNights: 8,
        minParticipants: 8,
        maxParticipants: 4,
        currency: 'USD',
      })
    ).rejects.toThrow(/Max participants must be >= min participants/i);
  });

  it('validates departure capacity constraint via Yup', async () => {
    await expect(
      departureSchema.validate({
        expeditionId: 'e1',
        departureName: 'Feb 2027',
        startDateUtc: '2027-02-12',
        endDateUtc: '2027-02-20',
        maxCapacity: 6,
        minParticipants: 8,
        currency: 'USD',
      })
    ).rejects.toThrow(/Min cannot exceed max capacity/i);
  });

  it('renders Add Destination CTA only when destinations.manage permission is present', () => {
    const allowedStore = makeStore(['destinations.manage']);
    const { unmount } = render(
      <Provider store={allowedStore}>
        <MemoryRouter>
          <DestinationsPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByRole('button', { name: /add destination/i })).toBeInTheDocument();
    unmount();

    const readOnlyStore = makeStore(['expeditions.view']);
    render(
      <Provider store={readOnlyStore}>
        <MemoryRouter>
          <DestinationsPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.queryByRole('button', { name: /add destination/i })).not.toBeInTheDocument();
  });
});
