import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAdminDesk } from '../context/adminDeskContext';
import { changeAdminPassword } from '../lib/api';
import { clearAdminToken } from '../lib/authStorage';

export function AdminPasswordPage() {
  const navigate = useNavigate();
  const { token } = useAdminDesk();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!currentPassword.trim()) {
      setError('Enter your current password.');
      return;
    }

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }

    if (newPassword.length > 72) {
      setError('New password cannot exceed 72 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    if (newPassword === currentPassword) {
      setError('New password must be different from your current password.');
      return;
    }

    setSubmitting(true);
    try {
      const message = await changeAdminPassword(
        token,
        currentPassword,
        newPassword
      );
      clearAdminToken();
      navigate('/admin/login', {
        replace: true,
        state: { message },
      });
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
    <div className="mx-auto max-w-lg">
      <div className="mb-6">
        <Link
          to="/admin/live"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C7BCB0] transition hover:text-[#E3A93B]"
        >
          <span aria-hidden="true">←</span> Back to Dashboard
        </Link>
      </div>

      <section className="studio-glass-strong rounded-3xl p-6 shadow-[0_24px_60px_rgba(0,0,0,0.48)] sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E3A93B]">
          Admin Security
        </p>
        <h1
          style={{ fontFamily: 'var(--font-display)' }}
          className="mt-1.5 text-2xl font-bold tracking-[-0.015em] text-[#F7F1E8] sm:text-3xl"
        >
          Change Studio Password
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#C7BCB0]">
          After saving your new password, you will be signed out so you can log
          back in and verify your updated credentials.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="current-password"
              className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7BCB0]"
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
              className="mt-2 w-full rounded-2xl border border-[#F7F1E8]/15 bg-[#0D0A09]/80 px-4 py-3 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:border-[#E3A93B] focus:bg-[#0D0A09] focus:outline-none focus:ring-2 focus:ring-[#E3A93B]/25"
            />
          </div>

          <div>
            <label
              htmlFor="new-password"
              className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7BCB0]"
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
              className="mt-2 w-full rounded-2xl border border-[#F7F1E8]/15 bg-[#0D0A09]/80 px-4 py-3 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:border-[#E3A93B] focus:bg-[#0D0A09] focus:outline-none focus:ring-2 focus:ring-[#E3A93B]/25"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7BCB0]"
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
              className="mt-2 w-full rounded-2xl border border-[#F7F1E8]/15 bg-[#0D0A09]/80 px-4 py-3 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:border-[#E3A93B] focus:bg-[#0D0A09] focus:outline-none focus:ring-2 focus:ring-[#E3A93B]/25"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-400/35 bg-red-950/60 px-4 py-3 text-sm text-red-200"
            >
              {error}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] w-full rounded-2xl bg-[#E3A93B] px-5 py-3.5 text-sm font-extrabold tracking-wide text-[#110E0D] shadow-[0_12px_30px_rgba(227,169,59,0.28)] transition hover:bg-[#F0BC56] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F1E8] disabled:opacity-60"
            >
              {submitting ? 'Updating Password…' : 'Save New Password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
