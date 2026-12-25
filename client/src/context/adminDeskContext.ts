import { createContext, useContext } from 'react';
import type { AdminDeskState } from '../hooks/useAdminLiveDesk';

export interface AdminDeskContextValue extends AdminDeskState {
  token: string;
  logout: () => void;
}

export const AdminDeskContext = createContext<AdminDeskContextValue | null>(
  null
);

export function useAdminDesk(): AdminDeskContextValue {
  const ctx = useContext(AdminDeskContext);
  if (!ctx) {
    throw new Error('useAdminDesk must be used inside AdminDeskProvider.');
  }
  return ctx;
}
