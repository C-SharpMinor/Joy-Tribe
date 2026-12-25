import { useCallback, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useAdminLiveDesk } from '../hooks/useAdminLiveDesk';
import { clearAdminToken, getAdminToken } from '../lib/authStorage';
import { AdminDeskContext } from './adminDeskContext';

interface AdminDeskProviderProps {
  children: ReactNode;
}

export function AdminDeskProvider({ children }: AdminDeskProviderProps) {
  const navigate = useNavigate();
  const token = getAdminToken() ?? '';

  const logout = useCallback(() => {
    clearAdminToken();
    navigate('/admin/login', { replace: true });
  }, [navigate]);

  const desk = useAdminLiveDesk(token, logout);

  return (
    <AdminDeskContext.Provider value={{ ...desk, token, logout }}>
      {children}
    </AdminDeskContext.Provider>
  );
}
