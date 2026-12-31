import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/redux/store';

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export function useHasPermission(permission?: string): boolean {
  const user = useAppSelector((s) => s.auth.user);
  if (!permission) return true;
  if (!user) return false;
  return user.permissions.includes(permission);
}
