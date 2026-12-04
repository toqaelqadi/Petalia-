import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '@/lib/api';
import { validateNewPassword } from '@/lib/petalia/password-policy';
import { Button, FormField } from '../shared/petalia-ui';
import { AuthCard } from './auth-card';

const BackToLogin = () => (
  <Link to="/login" className="justify-self-center text-sm font-bold underline underline-offset-4 pt-muted">
    Back to log in
  </Link>
);

function RequestOtpStage({ onSent }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError('Enter the email address of your admin account.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const message = await authApi.requestOtp(value);
      onSent(value, message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCard title="Forgot password?" subtitle="Enter your admin email and we'll send you a one-time code.">
      <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
        <FormField label="Email" error={error}>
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
        <Button type="submit" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send OTP'}
        </Button>
        <BackToLogin />
      </form>
    </AuthCard>
  );
}

function ResetStage({ email, message, onStartOver }) {
  const navigate = useNavigate();
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  // The backend turns a correct OTP into a one-time reset token. If the final
  // step fails, the token is kept so the user can retry without a new OTP.
  const resetTokenRef = useRef(null);
  const redirectTimer = useRef(null);

  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!resetTokenRef.current && !/^\d{6}$/.test(otp)) nextErrors.otp = 'Enter the 6-digit code from your email.';
    const passwordError = validateNewPassword(newPassword);
    if (passwordError) nextErrors.newPassword = passwordError;
    if (confirmPassword !== newPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      if (!resetTokenRef.current) {
        resetTokenRef.current = await authApi.verifyOtp(email, otp);
      }
      const doneMessage = await authApi.resetPassword({ email, resetToken: resetTokenRef.current, newPassword });
      setSuccessMessage(doneMessage);
      redirectTimer.current = setTimeout(() => {
        navigate('/login', { replace: true, state: { notice: 'Password updated. Log in with your new password.' } });
      }, 2000);
    } catch (requestError) {
      // A rejected OTP shows under the OTP field; anything else is a form-level error.
      const isOtpError = !resetTokenRef.current;
      if (!isOtpError && requestError.status === 400 && /token/i.test(requestError.message)) {
        resetTokenRef.current = null;
        setOtp('');
        setErrors({ form: 'This reset session expired. Request a new OTP to continue.' });
      } else {
        setErrors(isOtpError ? { otp: requestError.message } : { form: requestError.message });
      }
      setIsSubmitting(false);
    }
  };

  if (successMessage) {
    return (
      <AuthCard title="Password updated" subtitle={successMessage}>
        <div className="grid gap-4 text-center" role="status">
          <p className="pt-muted">Taking you to the login page…</p>
          <BackToLogin />
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset password" subtitle={message}>
      <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
        <FormField label="OTP" error={errors.otp}>
          <input
            type="text"
            name="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            className="pt-input"
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
            aria-invalid={Boolean(errors.otp)}
            maxLength={6}
            required
          />
        </FormField>
        <FormField label="New Password" error={errors.newPassword}>
          <input
            type="password"
            name="newPassword"
            autoComplete="new-password"
            className="pt-input"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            aria-invalid={Boolean(errors.newPassword)}
            required
          />
        </FormField>
        <FormField label="Confirm Password" error={errors.confirmPassword}>
          <input
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            className="pt-input"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            aria-invalid={Boolean(errors.confirmPassword)}
            required
          />
        </FormField>
        <p className="pt-hint">At least 8 characters.</p>
        {errors.form && (
          <p className="pt-error" role="alert">
            {errors.form}
          </p>
        )}
        <Button type="submit" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Resetting…' : 'Reset Password'}
        </Button>
        <button type="button" onClick={onStartOver} className="justify-self-center bg-transparent text-sm font-bold underline underline-offset-4 pt-muted">
          Didn&apos;t get a code? Start over
        </button>
        <BackToLogin />
      </form>
    </AuthCard>
  );
}

export function ForgotPasswordForm() {
  const [session, setSession] = useState(null);

  if (!session) {
    return <RequestOtpStage onSent={(email, message) => setSession({ email, message })} />;
  }
  return <ResetStage email={session.email} message={session.message} onStartOver={() => setSession(null)} />;
}
