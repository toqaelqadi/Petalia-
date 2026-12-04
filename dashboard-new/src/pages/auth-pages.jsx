import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { LoginForm } from '@/components/admin/auth/login-form';
import { ForgotPasswordForm } from '@/components/admin/auth/forgot-password-form';
import { useAdminStore } from '@/lib/petalia/admin-store-context';

function AuthPage({ title, children }) {
  const { isAuthenticated, isAuthLoading } = useAdminStore();

  useEffect(() => {
    document.title = `${title} | PETALIA Admin`;
  }, [title]);

  if (isAuthLoading) return <LoadingScreen />;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <main id="main" className="grid min-h-dvh place-items-center px-4 py-12">
      {children}
    </main>
  );
}

export function LoadingScreen() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status">
      <p className="pt-muted">Loading…</p>
    </div>
  );
}

export const LoginPage = () => (
  <AuthPage title="Sign in">
    <LoginForm />
  </AuthPage>
);

export const ForgotPasswordPage = () => (
  <AuthPage title="Reset password">
    <ForgotPasswordForm />
  </AuthPage>
);
