import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AdminShell } from '@/components/admin/shell/admin-shell';
import { Button, Panel } from '@/components/admin/shared/petalia-ui';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { LoadingScreen } from './auth-pages';

export default function DashboardLayout() {
  const { isAuthenticated, isAuthLoading, sessionExpired, isDataLoading, dataError, reload } = useAdminStore();

  useEffect(() => {
    document.title = 'PETALIA Admin';
  }, []);

  if (isAuthLoading) return <LoadingScreen />;
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={sessionExpired ? { notice: 'Your session expired. Please log in again.' } : undefined} />;
  }

  return (
    <AdminShell>
      {dataError ? (
        <Panel className="mx-auto grid max-w-lg gap-4 text-center">
          <h2 className="pt-display text-2xl">Could not load the dashboard</h2>
          <p className="pt-muted">{dataError}</p>
          <Button onClick={reload} className="justify-self-center">
            Try again
          </Button>
        </Panel>
      ) : isDataLoading ? (
        <p className="pt-muted py-16 text-center" role="status">
          Loading dashboard data…
        </p>
      ) : (
        <Outlet />
      )}
    </AdminShell>
  );
}
