import { useLayoutEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { Button, FormField } from '../shared/petalia-ui';
import { AuthCard } from './auth-card';

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAdminStore();
  const [theme, setTheme] = useState(() => window.localStorage.getItem('pt_admin_theme') || 'light');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const notice = location.state?.notice;

  useLayoutEffect(() => {
    document.documentElement.dataset.adminTheme = theme;
    window.localStorage.setItem('pt_admin_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === 'light' ? 'dark' : 'light'));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    const loginError = await login(email.trim(), password);
    setIsSubmitting(false);
    if (loginError) {
      setError(loginError);
      return;
    }
    navigate('/', { replace: true });
  };

  return (
    <>
      <button
        type="button"
        className="pt-login-theme-toggle"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      >
        {theme === 'light' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      </button>
      <AuthCard title="Welcome back" subtitle="Sign in to manage flowers, orders and delivery.">
        {notice && (
          <p className="pt-hint mb-4 text-center" role="status">
            {notice}
          </p>
        )}
        <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
          <FormField label="Email">
            <input
              type="email"
              name="email"
              autoComplete="username"
              className="pt-input"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(error)}
              maxLength={254}
              required
            />
          </FormField>
          <FormField label="Password">
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              className="pt-input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(error)}
              maxLength={1024}
              required
            />
          </FormField>
          <Link to="/forgot-password" className="justify-self-end text-sm font-bold underline underline-offset-4 pt-muted">
            Forgot Password?
          </Link>
          {error && (
            <p className="pt-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" className="mt-2 w-full" disabled={isSubmitting}>
            {isSubmitting ? 'LOGGING IN…' : 'LOG IN'}
          </Button>
        </form>
      </AuthCard>
    </>
  );
}
