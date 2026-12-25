import { Link, NavLink, Outlet } from 'react-router';
import { AdminDeskProvider } from '../context/AdminDeskProvider';
import { useAdminDesk } from '../context/adminDeskContext';

function AdminShell() {
  const { pendingSubmissions, polls, isStreamLive, error, reload, logout } =
    useAdminDesk();

  const livePollsCount = polls.filter((poll) => poll.isActive).length;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] ${
      isActive
        ? 'bg-[#E3A93B]/18 text-[#F7F1E8] ring-1 ring-[#E3A93B]/55'
        : 'text-[#C7BCB0] hover:bg-[#F7F1E8]/8 hover:text-[#F7F1E8]'
    }`;

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#110E0D] text-[#F7F1E8]">
      {/* Subtle Studio Top Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-80"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(227, 169, 59, 0.09) 0%, rgba(17, 14, 13, 0) 75%)',
        }}
      />

      {/* Persistent Studio Control Bar */}
      <header className="sticky top-0 z-30 border-b border-[#F7F1E8]/12 bg-[#110E0D]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Left: Brand Logo -> Central Dashboard (/admin/live) + SSE Status */}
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
              <span className="hidden border-l border-[#F7F1E8]/20 pl-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E3A93B] sm:inline-block">
                Producer Desk
              </span>
            </Link>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                isStreamLive
                  ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-300'
                  : 'border-[#E3A93B]/35 bg-[#E3A93B]/10 text-[#E3A93B]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isStreamLive
                    ? 'animate-pulse bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]'
                    : 'bg-[#E3A93B]'
                }`}
              />
              <span className="hidden sm:inline">
                {isStreamLive ? 'SSE Live' : 'Reconnecting'}
              </span>
            </span>
          </div>

          {/* Center: Primary Admin Navigation (Desktop) */}
          <nav
            aria-label="Producer navigation"
            className="hidden items-center gap-1.5 lg:flex"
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

          {/* Right: Viewer Shortcut & Log Out */}
          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] px-3 py-2 text-xs font-semibold text-[#C7BCB0] transition hover:border-[#F7F1E8]/30 hover:text-[#F7F1E8]"
            >
              Viewer View ↗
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

        {/* Mobile / Tablet Secondary Nav Bar */}
        <nav
          aria-label="Producer navigation mobile"
          className="flex items-center gap-1.5 overflow-x-auto border-t border-[#F7F1E8]/10 px-4 py-2 sm:px-6 lg:hidden"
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
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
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
