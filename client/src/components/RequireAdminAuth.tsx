import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { getAdminToken } from '../lib/authStorage';

interface RequireAdminAuthProps {
  children: ReactNode;
}

export function RequireAdminAuth({ children }: RequireAdminAuthProps) {
  const token = getAdminToken();
  const location = useLocation();

  if (!token) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
}