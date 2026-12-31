import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { Toaster } from 'sonner';
import { store } from '@/redux/store';
import { AppRouter } from '@/app/router/AppRouter';
import { useRefreshSessionMutation } from '@/redux/services/authApi';
import { clearCredentials, setCredentials } from '@/redux/slices/authSlice';
import { useAppDispatch } from '@/redux/hooks';

function hasSessionHintCookie(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie.split(';').some((part) => part.trim().startsWith('tlk_session_hint=1'));
}

const SessionInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [refreshSession] = useRefreshSessionMutation();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!hasSessionHintCookie()) {
      dispatch(clearCredentials());
      return;
    }

    refreshSession()
      .unwrap()
      .then((res) => {
        if (res.success && res.data) {
          dispatch(setCredentials(res.data));
        } else {
          dispatch(clearCredentials());
        }
      })
      .catch(() => {
        dispatch(clearCredentials());
      });
  }, [dispatch, refreshSession]);

  return <>{children}</>;
};

export function App() {
  return (
    <Provider store={store}>
      <SessionInitializer>
        <AppRouter />
        <Toaster
          position="top-center"
          richColors
          closeButton
          duration={4000}
          toastOptions={{
            classNames: {
              toast: 'font-sans rounded-xl border border-[#E2DAD0] shadow-lg',
              title: 'text-[13px] font-semibold leading-snug',
              description: 'text-xs leading-relaxed opacity-90',
            },
          }}
        />
      </SessionInitializer>
    </Provider>
  );
}

export default App;
