import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector, useHasPermission } from '@/redux/hooks';
import { ATMSkeleton } from '@/components/atoms/ATMSkeleton';

export const ProtectedRoute: React.FC = () => {
  const { user, accessToken, initialized } = useAppSelector((s) => s.auth);
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-3">
          <ATMSkeleton className="h-10 w-2/3 mx-auto" />
          <ATMSkeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!accessToken || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }

  return <Outlet />;
};

export const GuestRoute: React.FC = () => {
  const { user, accessToken } = useAppSelector((s) => s.auth);
  if (accessToken && user) {
    return <Navigate to={user.mustChangePassword ? '/change-password' : '/dashboard'} replace />;
  }
  return <Outlet />;
};

interface PermissionGuardProps {
  permission?: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  children,
  fallback = null,
}) => {
  const allowed = useHasPermission(permission);
  if (!allowed) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
};
