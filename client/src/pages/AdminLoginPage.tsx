import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { changeAdminPassword, loginAdmin } from '../lib/api';
import { getAdminToken, setAdminToken } from '../lib/authStorage';

type AuthMode = 'login' | 'change-password';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const existingToken = getAdminToken();

  const [mode, setMode] = useState<AuthMode>('login');
  const [password, setPassword] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const destination =
    (location.state as { from?: string } | null)?.from || '/admin/live';

  if (existingToken) {
    return <Navigate to={destination} replace />;
  }

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    if (nextMode === 'change-password') {
      setSuccessMessage(null);
    }
  };

  const handleLoginSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!password.trim()) {
      setError('Enter the studio admin password.');
      return;
    }

    setSubmitting(true);
    try {
      const token = await loginAdmin(password);
      setAdminToken(token);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to log in. Try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePasswordSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!currentPassword.trim()) {
      setError('Enter your current password.');
      return;
    }

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const message = await changeAdminPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPassword('');
      setSuccessMessage(message);
      setMode('login');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not update password. Try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-stone-950 px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-stone-800 bg-stone-900 p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-400">
            Studio Desk
          </span>
          <Link
            to="/"
            className="text-xs font-medium text-stone-400 transition hover:text-stone-200"
          >
            ← Viewer View
          </Link>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
          {mode === 'login' ? 'Joy Tribe Admin' : 'Change Admin Password'}
        </h1>
        <p className="mt-1 text-sm text-stone-400">
          {mode === 'login'
            ? "Sign in to open the Producer Queue, J's Reader Panel, and Live Poll controls."
            : 'Verify your current password to set a new studio password.'}
        </p>

        {successMessage && mode === 'login' && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-300"
          >
            {successMessage}
          </div>
        )}

        {mode === 'login' ? (
          <form
            onSubmit={(e) => void handleLoginSubmit(e)}
            className="mt-6 space-y-4"
          >
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wide text-stone-300"
              >
                Producer Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-3 text-sm text-white placeholder:text-stone-500 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-stone-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Open Producer Desk'}
            </button>

            <button
              type="button"
              onClick={() => switchMode('change-password')}
              className="w-full rounded-xl border border-stone-700 bg-stone-950/60 px-4 py-2.5 text-xs font-semibold text-stone-300 transition hover:border-stone-500 hover:text-white"
            >
              Change Password
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => void handleChangePasswordSubmit(e)}
            className="mt-6 space-y-4"
          >
            <div>
              <label
                htmlFor="current-password"
                className="block text-xs font-semibold uppercase tracking-wide text-stone-300"
              >
                Current Password
              </label>
              <input
                id="current-password"
                type="password"
                autoFocus
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="mt-1.5 w-full rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-3 text-sm text-white placeholder:text-stone-500 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
              />
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-semibold uppercase tracking-wide text-stone-300"
              >
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="mt-1.5 w-full rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-3 text-sm text-white placeholder:text-stone-500 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block text-xs font-semibold uppercase tracking-wide text-stone-300"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="mt-1.5 w-full rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-3 text-sm text-white placeholder:text-stone-500 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-stone-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? 'Updating...' : 'Save New Password'}
            </button>

            <button
              type="button"
              onClick={() => switchMode('login')}
              className="w-full rounded-xl border border-stone-700 bg-stone-950/60 px-4 py-2.5 text-xs font-semibold text-stone-300 transition hover:border-stone-500 hover:text-white"
            >
              ← Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}