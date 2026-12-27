import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { AdminDeskProvider } from '../context/AdminDeskProvider';
import { useAdminDesk } from '../context/adminDeskContext';
import {
  LiquidGlassBottomNav,
  type LiquidNavItem,
} from './LiquidGlassBottomNav';
import { RubberBandContainer } from './RubberBandContainer';

function AdminShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    pendingSubmissions,
    polls,
    loading,
    isStreamLive,
    error,
    reload,
    logout,
  } = useAdminDesk();

  const livePollsCount = polls.filter((poll) => poll.isActive).length;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex shrink-0 items-center gap-2 rounded-full px-2.5 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] md:px-3.5 ${
      isActive
        ? 'bg-[#E3A93B]/18 text-[#F7F1E8] ring-1 ring-[#E3A93B]/55'
        : 'text-[#C7BCB0] hover:bg-[#F7F1E8]/8 hover:text-[#F7F1E8]'
    }`;

  const isPasswordRoute = location.pathname.startsWith('/admin/password');

  const activeMobileId = location.pathname.startsWith('/admin/queue')
    ? 'queue'
    : location.pathname.startsWith('/admin/polls')
      ? 'polls'
      : location.pathname.startsWith('/admin/topics')
        ? 'topics'
        : 'live';

  const adminMobileItems: LiquidNavItem[] = [
    {
      id: 'live',
      label: 'Dashboard',
      icon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="8" height="8" rx="2" />
          <rect x="13" y="3" width="8" height="5" rx="2" />
          <rect x="13" y="10" width="8" height="11" rx="2" />
          <rect x="3" y="13" width="8" height="8" rx="2" />
        </svg>
      ),
      activeIcon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="8" height="8" rx="2" />
          <rect x="13" y="3" width="8" height="5" rx="2" />
          <rect x="13" y="10" width="8" height="11" rx="2" />
          <rect x="3" y="13" width="8" height="8" rx="2" />
        </svg>
      ),
    },
    {
      id: 'queue',
      label: 'Queue',
      badge: pendingSubmissions.length > 0 ? pendingSubmissions.length : undefined,
      icon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h10" />
        </svg>
      ),
      activeIcon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h10" />
        </svg>
      ),
    },
    {
      id: 'polls',
      label: 'Polls',
      badge: livePollsCount > 0 ? livePollsCount : undefined,
      icon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4v8l5.5 3.5" />
        </svg>
      ),
      activeIcon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 4a8 8 0 1 0 7.1 11.7L12 12V4Z" />
          <path d="M14 4.3A8 8 0 0 1 19.7 10H14V4.3Z" />
        </svg>
      ),
    },
    {
      id: 'topics',
      label: 'Topics',
      icon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 12c0 4-3.6 7-8 7a9 9 0 0 1-3.5-.7L4 20l1.3-3.6A6.8 6.8 0 0 1 4 12c0-4 3.6-7 8-7s8 3 8 7Z" />
        </svg>
      ),
      activeIcon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 12c0 4-3.6 7-8 7a9 9 0 0 1-3.5-.7L4 20l1.3-3.6A6.8 6.8 0 0 1 4 12c0-4 3.6-7 8-7s8 3 8 7Z" />
        </svg>
      ),
    },
  ];

  const handleMobileSelect = (id: string) => {
    if (id === 'live') navigate('/admin/live');
    else if (id === 'queue') navigate('/admin/queue');
    else if (id === 'polls') navigate('/admin/polls');
    else if (id === 'topics') navigate('/admin/topics');
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#110E0D] text-[#F7F1E8]">
      {/* Subtle Studio Top Ambient Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-80"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(227, 169, 59, 0.09) 0%, rgba(17, 14, 13, 0) 75%)',
        }}
      />

      {/* Persistent Studio Control Bar (Nav links desktop-only; mobile uses Liquid Glass bottom dock) */}
      <header className="sticky top-0 z-30 border-b border-[#F7F1E8]/12 bg-[#110E0D]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Left: Brand Logo -> Central Dashboard (/admin/live) + Offline Reconnect Notice Only */}
          <div className="flex items-center gap-3">
            <Link
              to="/admin/live"
              aria-label="Joy Tribe Producer Dashboard"
              className="group flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B]"
            >
              <img
                src="/images/tms-logo.png"
                alt="The Morayo Show"
                width={349}
                height={182}
                className="h-8 w-auto object-contain brightness-0 invert transition-transform duration-200 group-hover:scale-[1.03] sm:h-9"
              />
              <span className="hidden border-l border-[#F7F1E8]/20 pl-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E3A93B] lg:inline-block">
                Producer Desk
              </span>
            </Link>

            {!loading && !isStreamLive && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E3A93B]/35 bg-[#E3A93B]/10 px-2.5 py-1 text-[11px] font-semibold text-[#E3A93B]"
              >
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E3A93B]" />
                <span>Reconnecting…</span>
              </span>
            )}
          </div>

          {/* Center: Primary Admin Navigation (Desktop sm+) */}
          <nav
            aria-label="Producer navigation"
            className="hidden items-center gap-1 sm:flex md:gap-1.5"
          >
            <NavLink to="/admin/live" end className={navLinkClass}>
              Dashboard
            </NavLink>

            <NavLink to="/admin/queue" className={navLinkClass}>
              <span>Incoming Queue</span>
              {pendingSubmissions.length > 0 && (
                <span className="rounded-full bg-[#E3A93B] px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-[#110E0D] tabular-nums">
                  {pendingSubmissions.length}
                </span>
              )}
            </NavLink>

            <NavLink to="/admin/polls" className={navLinkClass}>
              <span>Polls</span>
              {livePollsCount > 0 && (
                <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-emerald-300 ring-1 ring-emerald-500/40 tabular-nums">
                  {livePollsCount} Live
                </span>
              )}
            </NavLink>

            <NavLink to="/admin/password" className={navLinkClass}>
              Change Password
            </NavLink>
          </nav>

          {/* Right: Mobile Password Shortcut, Viewer Shortcut & Log Out */}
          <div className="flex items-center gap-2">
            <Link
              to="/admin/password"
              aria-label="Change Password"
              title="Change Password"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition sm:hidden ${
                isPasswordRoute
                  ? 'border-[#E3A93B]/60 bg-[#E3A93B]/18 text-[#E3A93B]'
                  : 'border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] text-[#C7BCB0] hover:border-[#F7F1E8]/30 hover:text-[#F7F1E8]'
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="5" y="11" width="14" height="9" rx="2.5" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            </Link>
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] px-3 py-2 text-xs font-semibold text-[#C7BCB0] transition hover:border-[#F7F1E8]/30 hover:text-[#F7F1E8]"
            >
              Viewer View
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-xl border border-red-400/30 bg-red-950/45 px-3 py-2 text-xs font-bold text-red-200 transition hover:border-red-400/55 hover:bg-red-950/75"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      {/* Rubber-Banded Scrollable Admin Workspace */}
      <RubberBandContainer className="relative z-10 flex-1">
        <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 sm:pb-10 lg:px-8">
          {error && (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/35 bg-red-950/55 px-4 py-3 text-sm text-red-200"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void reload()}
                className="shrink-0 rounded-xl bg-[#E3A93B] px-3.5 py-1.5 text-xs font-extrabold text-[#110E0D] transition hover:bg-[#F0BC56]"
              >
                Retry
              </button>
            </div>
          )}

          <Outlet />
        </main>
      </RubberBandContainer>

      {/* Apple Liquid Glass Mobile Bottom Menu (Replaces Mobile Admin Navbar) */}
      <LiquidGlassBottomNav
        items={adminMobileItems}
        activeId={activeMobileId}
        onSelect={handleMobileSelect}
        ariaLabel="Producer mobile navigation"
      />
    </div>
  );
}

export function AdminLayout() {
  return (
    <AdminDeskProvider>
      <AdminShell />
    </AdminDeskProvider>
  );
}
