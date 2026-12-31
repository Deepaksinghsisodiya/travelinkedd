import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/redux/slices/authSlice';
import uiReducer from '@/redux/slices/uiSlice';
import { baseApi } from '@/redux/services/baseApi';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { LoginPage } from '@/features/auth/pages/LoginPage';

function createTestStore(permissions: string[] = []) {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: authReducer,
      ui: uiReducer,
    },
    preloadedState: {
      auth: {
        accessToken: permissions.length ? 'test-token' : null,
        initialized: true,
        user: permissions.length
          ? {
              id: 'u1',
              fullName: 'Test Admin',
              email: 'admin@travelinkedd.com',
              mustChangePassword: false,
              roles: ['Admin'],
              permissions,
            }
          : null,
      },
    },
    middleware: (gdm) => gdm().concat(baseApi.middleware),
  });
}

describe('ATM Components & PermissionGuard', () => {
  it('renders ATMButton and disables when loading', () => {
    render(<ATMButton isLoading>Save</ATMButton>);
    expect(screen.getByRole('button', { name: /save/i })).toBeDisabled();
  });

  it('displays validation error in ATMTextField when touched', () => {
    render(
      <ATMTextField
        label="Email"
        name="email"
        error="Email is required"
        touched={true}
        onChange={() => {}}
        value=""
      />
    );
    expect(screen.getByText('Email is required')).toBeInTheDocument();
  });

  it('hides children in PermissionGuard when permission is missing', () => {
    const store = createTestStore(['dashboard.view']);
    render(
      <Provider store={store}>
        <PermissionGuard permission="users.manage">
          <button type="button">Delete User</button>
        </PermissionGuard>
      </Provider>
    );
    expect(screen.queryByRole('button', { name: /delete user/i })).not.toBeInTheDocument();
  });

  it('shows Formik + Yup validation errors on LoginPage submit', async () => {
    const store = createTestStore([]);
    render(
      <Provider store={store}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </Provider>
    );

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument();
      expect(screen.getByText('Password is required')).toBeInTheDocument();
    });
  });

  it('does not cascade 401 on /auth/login into /auth/refresh and shows inline error alert', async () => {
    const calledUrls: string[] = [];
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation((input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof Request ? input.url : input.toString();
      calledUrls.push(urlStr);
      return Promise.resolve(
        new Response(JSON.stringify({ status: 401, title: 'Unauthorized', detail: 'Invalid email or password.' }), {
          status: 401,
          headers: { 'Content-Type': 'application/problem+json' },
        })
      );
    });

    try {
      const store = createTestStore([]);
      render(
        <Provider store={store}>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </Provider>
      );

      fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'admin@travelinkedd.com' } });
      fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'WrongPassword123' } });
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password.');
      });
      expect(calledUrls.some((u) => u.includes('/auth/login'))).toBe(true);
      expect(calledUrls.some((u) => u.includes('/auth/refresh'))).toBe(false);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('toggles password masking and closes ATMModal cleanly on Escape key', () => {
    const onClose = vi.fn();
    render(
      <ATMModal open onClose={onClose} title="Security Check">
        <ATMTextField label="Staff Passcode" name="passcode" type="password" value="Secret" onChange={() => {}} />
      </ATMModal>
    );

    const input = screen.getByLabelText(/staff passcode/i) as HTMLInputElement;
    expect(input.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: /reveal characters/i }));
    expect(input.type).toBe('text');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
