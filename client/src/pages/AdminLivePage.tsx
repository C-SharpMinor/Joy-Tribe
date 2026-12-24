import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { IncomingQueuePanel } from '../components/IncomingQueuePanel';
import { PollLauncherPanel } from '../components/PollLauncherPanel';
import { ReaderPanel } from '../components/ReaderPanel';
import { useAdminLiveDesk } from '../hooks/useAdminLiveDesk';
import { clearAdminToken, getAdminToken } from '../lib/authStorage';

export function AdminLivePage() {
  const navigate = useNavigate();
  const token = getAdminToken() ?? '';
  const [readerFocusMode, setReaderFocusMode] = useState(false);

  const handleLogout = useCallback(() => {
    clearAdminToken();
    navigate('/admin/login', { replace: true });
  }, [navigate]);

  const {
    pendingSubmissions,
    approvedSubmissions,
    polls,
    loading,
    error,
    isStreamLive,
    busySubmissionIds,
    busyPollId,
    highlightedApprovedIds,
    moderateSubmission,
    createPoll,
    activatePoll,
    closePoll,
    reload,
  } = useAdminLiveDesk(token, handleLogout);

  return (
    <div className="min-h-dvh bg-stone-100 pb-10">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-stone-900">
                Joy Tribe — Producer &amp; Reader Desk
              </h1>
              <p className="text-xs text-stone-500">
                Live moderation, J&apos;s on-set feed &amp; poll control
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                isStreamLive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isStreamLive ? 'animate-pulse bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {isStreamLive ? 'SSE Connected' : 'Reconnecting'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setReaderFocusMode((prev) => !prev)}
              className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                readerFocusMode
                  ? 'border-stone-900 bg-stone-900 text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
              }`}
            >
              {readerFocusMode ? 'Exit Reader Focus' : "J's Reader Focus"}
            </button>
            <Link
              to="/admin/topics"
              className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
            >
              Topic Insights
            </Link>
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
            >
              Viewer View ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void reload()}
              className="shrink-0 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-2xl bg-stone-200 lg:col-span-4" />
            <div className="h-96 animate-pulse rounded-2xl bg-stone-300 lg:col-span-5" />
            <div className="h-96 animate-pulse rounded-2xl bg-stone-200 lg:col-span-3" />
          </div>
        ) : readerFocusMode ? (
          <div className="mx-auto max-w-3xl">
            <ReaderPanel
              submissions={approvedSubmissions}
              busyIds={busySubmissionIds}
              highlightedIds={highlightedApprovedIds}
              isFocusMode
              onModerate={moderateSubmission}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <IncomingQueuePanel
                submissions={pendingSubmissions}
                busyIds={busySubmissionIds}
                onModerate={moderateSubmission}
              />
            </div>

            <div className="lg:col-span-5">
              <ReaderPanel
                submissions={approvedSubmissions}
                busyIds={busySubmissionIds}
                highlightedIds={highlightedApprovedIds}
                isFocusMode={false}
                onModerate={moderateSubmission}
              />
            </div>

            <div className="lg:col-span-3">
              <PollLauncherPanel
                polls={polls}
                busyPollId={busyPollId}
                onCreatePoll={createPoll}
                onActivatePoll={activatePoll}
                onClosePoll={closePoll}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}