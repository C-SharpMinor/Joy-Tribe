import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { RubberBandContainer } from '../components/RubberBandContainer';
import { loginAdmin } from '../lib/api';
import { getAdminToken, setAdminToken } from '../lib/authStorage';

interface LoginLocationState {
  from?: string;
  message?: string;
}

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const existingToken = getAdminToken();

  const state = (location.state as LoginLocationState | null) ?? null;
  const destination = state?.from || '/admin/live';
  const statusBanner = state?.message ?? null;

  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (existingToken) {
    return <Navigate to={destination} replace />;
  }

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

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#110E0D] text-[#F7F1E8]">
      {/* Subtle studio ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 50% 28%, rgba(227, 169, 59, 0.14) 0%, rgba(17, 14, 13, 0) 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="studio-grain pointer-events-none fixed inset-0"
      />

      <RubberBandContainer className="relative z-10 flex min-h-dvh items-center justify-center px-4 py-12">
        <div className="studio-glass-strong w-full max-w-md rounded-3xl p-7 shadow-[0_28px_72px_rgba(0,0,0,0.65)] sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <img
              src="/images/tms-logo.png"
              alt="The Morayo Show"
              width={349}
              height={182}
              className="h-9 w-auto object-contain brightness-0 invert"
            />
            <Link
              to="/"
              className="rounded-full border border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] px-3 py-1.5 text-xs font-semibold text-[#C7BCB0] transition hover:border-[#E3A93B]/50 hover:text-[#F7F1E8]"
            >
              ← Viewer View
            </Link>
          </div>

          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-[#E3A93B]">
            Producer Control Center
          </p>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="mt-1.5 text-3xl font-bold tracking-[-0.02em] text-[#F7F1E8]"
          >
            Studio Desk Sign In
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#C7BCB0]">
            Sign in to open the live dashboard, moderate incoming viewer
            submissions, and manage on-air polls.
          </p>

          {statusBanner && (
            <div
              role="status"
              className="mt-5 rounded-2xl border border-emerald-400/35 bg-emerald-950/60 px-4 py-3 text-sm font-medium text-emerald-200"
            >
              {statusBanner}
            </div>
          )}

          <form
            onSubmit={(e) => void handleLoginSubmit(e)}
            className="mt-6 space-y-4"
          >
            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7BCB0]"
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
                placeholder="Enter studio password"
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

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] w-full rounded-2xl bg-[#E3A93B] px-5 py-3.5 text-sm font-extrabold tracking-wide text-[#110E0D] transition hover:bg-[#F0BC56] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F1E8] disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Open Producer Dashboard'}
            </button>
          </form>
        </div>
      </RubberBandContainer>
    </div>
  );
}