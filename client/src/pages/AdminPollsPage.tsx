import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CreatePollModal } from '../components/CreatePollModal';
import { useAdminDesk } from '../context/adminDeskContext';

type PollsTab = 'live' | 'closed';

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function AdminPollsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    polls,
    loading,
    busyPollId,
    createPoll,
    activatePoll,
    closePoll,
    deletePoll,
  } = useAdminDesk();

  const activeTab: PollsTab =
    searchParams.get('tab') === 'closed' ? 'closed' : 'live';

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const selectTab = (nextTab: PollsTab) => {
    setConfirmDeleteId(null);
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  const livePolls = polls.filter((poll) => poll.isActive);
  const notLivePolls = polls.filter((poll) => !poll.isActive);
  const visiblePolls = activeTab === 'live' ? livePolls : notLivePolls;

  const handleConfirmDelete = async (pollId: string) => {
    await deletePoll(pollId);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb */}
      <div>
        <Link
          to="/admin/live"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C7BCB0] transition hover:text-[#E3A93B]"
        >
          <span aria-hidden="true">←</span> Back to Dashboard
        </Link>
      </div>

      {/* Page Header + Link-Styled "Create new poll" Span */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-400">
            Studio Poll Control
          </p>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="mt-1 text-3xl font-bold tracking-[-0.02em] text-[#F7F1E8] sm:text-4xl"
          >
            Polls Manager
          </h1>
          <p className="mt-1.5 text-sm text-[#C7BCB0]">
            Toggle any poll Live or Not Live independently, monitor real-time
            votes, or remove old polls.
          </p>
        </div>

        {/* Intentionally rendered as a clean link-styled span (not a heavy button) */}
        <span
          id="create-new-poll-trigger"
          role="button"
          tabIndex={0}
          onClick={() => setModalOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setModalOpen(true);
            }
          }}
          className="cursor-pointer py-1 text-sm font-semibold text-[#E3A93B] underline decoration-[#E3A93B]/50 underline-offset-4 transition hover:text-[#F0BC56] hover:decoration-[#F0BC56] focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B]"
        >
          Create new poll
        </span>
      </div>

      {/* 2 Sub-Navs: Live & Not Live */}
      <nav
        aria-label="Poll status sections"
        className="flex items-center gap-2 border-b border-[#F7F1E8]/12 pb-3"
      >
        <button
          id="polls-tab-live"
          type="button"
          aria-pressed={activeTab === 'live'}
          onClick={() => selectTab('live')}
          className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-2xl border px-5 py-2.5 text-sm font-bold transition ${
            activeTab === 'live'
              ? 'border-emerald-400/60 bg-emerald-950/55 text-[#F7F1E8] shadow-[0_8px_22px_rgba(34,197,94,0.16)]'
              : 'border-[#F7F1E8]/12 bg-[#F7F1E8]/[0.03] text-[#C7BCB0] hover:border-[#F7F1E8]/28 hover:text-[#F7F1E8]'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>Live</span>
          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-extrabold tabular-nums text-emerald-300">
            {livePolls.length}
          </span>
        </button>

        <button
          id="polls-tab-closed"
          type="button"
          aria-pressed={activeTab === 'closed'}
          onClick={() => selectTab('closed')}
          className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-2xl border px-5 py-2.5 text-sm font-bold transition ${
            activeTab === 'closed'
              ? 'border-[#E3A93B]/60 bg-[#E3A93B]/15 text-[#F7F1E8] shadow-[0_8px_22px_rgba(227,169,59,0.14)]'
              : 'border-[#F7F1E8]/12 bg-[#F7F1E8]/[0.03] text-[#C7BCB0] hover:border-[#F7F1E8]/28 hover:text-[#F7F1E8]'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-[#8F847A]" />
          <span>Not Live</span>
          <span className="rounded-full bg-[#F7F1E8]/10 px-2 py-0.5 text-xs font-extrabold tabular-nums text-[#F7F1E8]">
            {notLivePolls.length}
          </span>
        </button>
      </nav>

      {/* Poll Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-3xl bg-[#1B1614]" />
          <div className="h-64 animate-pulse rounded-3xl bg-[#1B1614]" />
        </div>
      ) : visiblePolls.length === 0 ? (
        <div className="studio-glass-strong rounded-3xl px-6 py-14 text-center">
          <p
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-2xl font-bold text-[#F7F1E8]"
          >
            {activeTab === 'live'
              ? 'No Live Polls Right Now'
              : 'No Draft or Closed Polls'}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#C7BCB0]">
            {activeTab === 'live'
              ? 'Activate a poll from the Not Live section or create a new poll to go live on viewer screens.'
              : 'All polls are currently live, or no polls have been created yet.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
            {activeTab === 'live' && notLivePolls.length > 0 && (
              <button
                type="button"
                onClick={() => selectTab('closed')}
                className="rounded-xl border border-[#E3A93B]/45 bg-[#E3A93B]/14 px-4 py-2 text-xs font-bold text-[#E3A93B] transition hover:bg-[#E3A93B]/22"
              >
                View Not Live ({notLivePolls.length}) →
              </button>
            )}
            <span
              role="button"
              tabIndex={0}
              onClick={() => setModalOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setModalOpen(true);
                }
              }}
              className="cursor-pointer text-sm font-semibold text-[#E3A93B] underline decoration-[#E3A93B]/50 underline-offset-4 transition hover:text-[#F0BC56]"
            >
              Create new poll
            </span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {visiblePolls.map((poll) => {
            const totalVotes = poll.options.reduce(
              (sum, opt) => sum + opt.votes,
              0
            );
            const isBusy = busyPollId === poll._id;
            const isConfirmingDelete = confirmDeleteId === poll._id;

            return (
              <article
                key={poll._id}
                className={`studio-glass-strong flex flex-col justify-between rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.42)] transition ${
                  poll.isActive
                    ? 'border-emerald-400/35'
                    : 'border-[#F7F1E8]/12'
                }`}
              >
                <div>
                  {/* Card Top Meta */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] ${
                        poll.isActive
                          ? 'border-emerald-400/40 bg-emerald-950/65 text-emerald-300'
                          : 'border-[#F7F1E8]/15 bg-[#F7F1E8]/[0.05] text-[#C7BCB0]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          poll.isActive
                            ? 'animate-pulse bg-emerald-400'
                            : 'bg-[#8F847A]'
                        }`}
                      />
                      {poll.isActive ? 'Live' : 'Not Live'}
                    </span>

                    <div className="flex items-center gap-3 text-xs font-medium text-[#8F847A]">
                      <span className="font-semibold tabular-nums text-[#C7BCB0]">
                        {totalVotes.toLocaleString()}{' '}
                        {totalVotes === 1 ? 'vote' : 'votes'}
                      </span>
                      <span>·</span>
                      <span>{formatDateTime(poll.createdAt)}</span>
                    </div>
                  </div>

                  {/* Poll Question */}
                  <h2
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="mt-4 text-xl font-bold leading-snug text-[#F7F1E8]"
                  >
                    {poll.question}
                  </h2>

                  {/* Options Breakdown */}
                  <div className="mt-5 space-y-3">
                    {poll.options.map((opt) => {
                      const pct =
                        totalVotes > 0
                          ? Math.round((opt.votes / totalVotes) * 100)
                          : 0;
                      return (
                        <div key={opt._id}>
                          <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                            <span className="font-semibold text-[#F7F1E8]">
                              {opt.label}
                            </span>
                            <span className="shrink-0 font-bold tabular-nums text-[#C7BCB0]">
                              {opt.votes.toLocaleString()} ({pct}%)
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#F7F1E8]/10">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                poll.isActive
                                  ? 'bg-emerald-400'
                                  : 'bg-[#E3A93B]/75'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Spacious Card Action Bar — Status Toggle Clearly Separated from Delete */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F7F1E8]/12 pt-5">
                  <div>
                    {poll.isActive ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void closePoll(poll._id)}
                        className="min-h-[42px] rounded-xl border border-[#E3A93B]/45 bg-[#E3A93B]/14 px-4 py-2 text-xs font-extrabold text-[#E3A93B] transition hover:bg-[#E3A93B]/24 active:scale-[0.98] disabled:opacity-50"
                      >
                        {isBusy ? 'Updating…' : 'Close Poll'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void activatePoll(poll._id)}
                        className="min-h-[42px] rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-[#0B1610] shadow-[0_8px_20px_rgba(34,197,94,0.25)] transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50"
                      >
                        {isBusy ? 'Activating…' : 'Make Live'}
                      </button>
                    )}
                  </div>

                  {/* Safe 2-Step Inline Delete */}
                  <div>
                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-red-200">
                          Delete poll?
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleConfirmDelete(poll._id)}
                          className="min-h-[38px] rounded-xl bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-red-500 disabled:opacity-50"
                        >
                          {isBusy ? 'Deleting…' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] rounded-xl border border-[#F7F1E8]/16 bg-[#F7F1E8]/[0.05] px-3 py-1.5 text-xs font-semibold text-[#C7BCB0] transition hover:text-[#F7F1E8]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(poll._id)}
                        className="min-h-[42px] rounded-xl border border-red-400/28 bg-red-950/35 px-4 py-2 text-xs font-bold text-red-200 transition hover:border-red-400/55 hover:bg-red-950/65 disabled:opacity-50"
                      >
                        Delete Poll
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Centered Create Poll Modal */}
      {modalOpen && (
        <CreatePollModal
          onCreatePoll={createPoll}
          onClose={() => setModalOpen(false)}
          onGoToNotLive={() => {
            setModalOpen(false);
            selectTab('closed');
          }}
        />
      )}
    </div>
  );
}
