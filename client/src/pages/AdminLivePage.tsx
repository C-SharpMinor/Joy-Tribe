import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { PollsDonutChart } from '../components/PollsDonutChart';
import { TopicsBarChart } from '../components/TopicsBarChart';
import { useAdminDesk } from '../context/adminDeskContext';
import type { LiveSubmissionType } from '../types/joyTribe';

interface LiveCategoryNav {
  id: LiveSubmissionType;
  label: string;
  accentBadge: string;
  activeTabClasses: string;
  emptyCopy: string;
}

const LIVE_CATEGORIES: LiveCategoryNav[] = [
  {
    id: 'live_question',
    label: 'Guest Question',
    accentBadge: 'bg-[#E3A93B]/15 text-[#E3A93B] border-[#E3A93B]/35',
    activeTabClasses: 'border-[#E3A93B] bg-[#E3A93B]/18 text-[#F7F1E8]',
    emptyCopy:
      'No approved guest questions right now. Approve items in Incoming Queue to bring them here.',
  },
  {
    id: 'shoutout',
    label: 'Shoutout / Birthday',
    accentBadge: 'bg-[#E04E36]/15 text-[#F48A77] border-[#E04E36]/35',
    activeTabClasses: 'border-[#E04E36] bg-[#E04E36]/20 text-[#F7F1E8]',
    emptyCopy:
      'No approved shoutouts or birthday wishes right now. Check Incoming Queue for pending entries.',
  },
  {
    id: 'hot_take',
    label: 'Hot Take',
    accentBadge: 'bg-[#C92466]/18 text-[#F48DB4] border-[#C92466]/40',
    activeTabClasses: 'border-[#C92466] bg-[#C92466]/20 text-[#F7F1E8]',
    emptyCopy:
      'No approved hot takes right now. Approve bold viewer takes from Incoming Queue to read on air.',
  },
];

type MessageViewMode = 'approved' | 'read';

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function AdminLivePage() {
  const navigate = useNavigate();
  const {
    submissions,
    pendingSubmissions,
    approvedSubmissions,
    readSubmissions,
    polls,
    loading,
    busySubmissionIds,
    highlightedApprovedIds,
    moderateSubmission,
    deleteSubmission,
  } = useAdminDesk();

  const [activeCategory, setActiveCategory] =
    useState<LiveSubmissionType>('live_question');
  const [viewMode, setViewMode] = useState<MessageViewMode>('approved');

  // Chart datasets — Bar chart counts strictly approved stories & topic requests
  const livePollsCount = polls.filter((poll) => poll.isActive).length;
  const notLivePollsCount = polls.length - livePollsCount;

  const brownsCouchCount = submissions.filter(
    (s) => s.type === 'browns_couch' && s.status === 'approved'
  ).length;
  const topicRequestCount = submissions.filter(
    (s) => s.type === 'topic_idea' && s.status === 'approved'
  ).length;

  // Live Show messages dataset (Approved ready to read vs. Read history)
  const sourceMessages =
    viewMode === 'approved' ? approvedSubmissions : readSubmissions;
  const filteredMessages = sourceMessages.filter(
    (item) => item.type === activeCategory
  );
  const currentCategoryMeta =
    LIVE_CATEGORIES.find((cat) => cat.id === activeCategory) ??
    LIVE_CATEGORIES[0];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-3xl bg-[#1B1614]" />
          <div className="h-72 animate-pulse rounded-3xl bg-[#1B1614]" />
        </div>
        <div className="h-80 animate-pulse rounded-3xl bg-[#1B1614]" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Dashboard Greeting & Quick Pending Alert */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl font-bold tracking-[-0.02em] text-[#F7F1E8] sm:text-4xl"
          >
            Studio Dashboard
          </h1>
        </div>

        {pendingSubmissions.length > 0 && (
          <Link
            to="/admin/queue"
            className="inline-flex items-center gap-2.5 rounded-2xl border border-[#E3A93B]/45 bg-[#E3A93B]/12 px-4 py-2.5 text-xs font-bold text-[#F7F1E8] transition hover:bg-[#E3A93B]/20"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#E3A93B]" />
            <span>
              {pendingSubmissions.length}{' '}
              {pendingSubmissions.length === 1 ? 'message' : 'messages'}{' '}
              awaiting approval in Incoming Queue
            </span>
          </Link>
        )}
      </div>

      {/* ============================================================
          SECTION 1: Interactive Studio Charts (Polls Donut + Topics Bar)
         ============================================================ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PollsDonutChart
          liveCount={livePollsCount}
          notLiveCount={notLivePollsCount}
          onSelectTab={(tab) => navigate(`/admin/polls?tab=${tab}`)}
        />

        <TopicsBarChart
          brownsCouchCount={brownsCouchCount}
          topicRequestCount={topicRequestCount}
          onSelectType={(type) => navigate(`/admin/topics?type=${type}`)}
        />
      </div>

      {/* ============================================================
          SECTION 2: Live Show Messages by Category Sub-Navs
         ============================================================ */}
      <section className="studio-glass-strong rounded-3xl p-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F7F1E8]/12 pb-5">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-2xl font-bold text-[#F7F1E8]"
            >
              Live Show Messages
            </h2>
            <p className="mt-1 text-xs text-[#C7BCB0]">
              {viewMode === 'approved'
                ? 'Approved messages cleared by producers and ready to read aloud on air.'
                : 'Previously read live show messages for reference.'}
            </p>
          </div>

          {/* Ready to Read vs. Read History Switcher */}
          <div
            role="group"
            aria-label="Filter live show messages by read status"
            className="inline-flex rounded-xl border border-[#F7F1E8]/14 bg-[#0D0A09]/70 p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('approved')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                viewMode === 'approved'
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                  : 'text-[#C7BCB0] hover:text-[#F7F1E8]'
              }`}
            >
              Ready to Read (
              {
                approvedSubmissions.filter((s) =>
                  LIVE_CATEGORIES.some((cat) => cat.id === s.type)
                ).length
              }
              )
            </button>
            <button
              type="button"
              onClick={() => setViewMode('read')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                viewMode === 'read'
                  ? 'bg-[#F7F1E8]/14 text-[#F7F1E8]'
                  : 'text-[#C7BCB0] hover:text-[#F7F1E8]'
              }`}
            >
              Read History (
              {
                readSubmissions.filter((s) =>
                  LIVE_CATEGORIES.some((cat) => cat.id === s.type)
                ).length
              }
              )
            </button>
          </div>
        </div>

        {/* Sub-Nav Category Tabs: Guest Question | Shoutout / Birthday | Hot Take */}
        <nav
          aria-label="Live show message categories"
          className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          {LIVE_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id;
            const count = sourceMessages.filter(
              (item) => item.type === category.id
            ).length;

            return (
              <button
                key={category.id}
                id={`live-category-tab-${category.id}`}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveCategory(category.id)}
                className={`flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                  isSelected
                    ? category.activeTabClasses
                    : 'border-[#F7F1E8]/12 bg-[#F7F1E8]/[0.03] text-[#C7BCB0] hover:border-[#F7F1E8]/28 hover:text-[#F7F1E8]'
                }`}
              >
                <span className="text-sm font-bold">{category.label}</span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${category.accentBadge}`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Filtered Message Cards */}
        <div className="mt-6">
          {filteredMessages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#F7F1E8]/16 bg-[#0D0A09]/45 px-6 py-12 text-center">
              <p
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-lg font-bold text-[#F7F1E8]"
              >
                {viewMode === 'approved'
                  ? `No ${currentCategoryMeta.label} messages ready`
                  : `No read ${currentCategoryMeta.label} messages yet`}
              </p>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#C7BCB0]">
                {viewMode === 'approved'
                  ? currentCategoryMeta.emptyCopy
                  : 'Messages you mark as read on air will appear here for reference.'}
              </p>
              {viewMode === 'approved' && (
                <Link
                  to="/admin/queue"
                  className="mt-4 inline-flex items-center rounded-xl border border-[#E3A93B]/45 bg-[#E3A93B]/12 px-4 py-2 text-xs font-bold text-[#E3A93B] transition hover:bg-[#E3A93B]/20"
                >
                  Open Incoming Queue
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredMessages.map((item) => {
                const isBusy = busySubmissionIds.includes(item._id);
                const isFresh = highlightedApprovedIds.includes(item._id);
                const sender = item.isAnonymous ? 'Anonymous' : item.senderName;

                return (
                  <article
                    key={item._id}
                    className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-300 ${
                      isFresh
                        ? 'border-[#E3A93B] bg-[#1D1713] ring-2 ring-[#E3A93B]/35'
                        : 'border-[#F7F1E8]/12 bg-[#161210]'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${currentCategoryMeta.accentBadge}`}
                          >
                            {currentCategoryMeta.label}
                          </span>
                          {isFresh && (
                            <span className="rounded-full bg-[#E3A93B] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#110E0D]">
                              New
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-medium text-[#8F847A]">
                          {formatTime(item.createdAt)}
                        </span>
                      </div>

                      <p className="mt-4 whitespace-pre-wrap text-base font-semibold leading-relaxed text-[#F7F1E8] sm:text-lg">
                        &ldquo;{item.content}&rdquo;
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F7F1E8]/10 pt-4">
                      <p className="text-xs font-semibold text-[#C7BCB0]">
                        — {sender}
                        {item.location ? ` · ${item.location}` : ''}
                      </p>

                      {viewMode === 'approved' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void moderateSubmission(item._id, 'read')}
                          className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-[#0B1610] transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50"
                        >
                          {isBusy ? 'Updating…' : '✓ Mark as Read'}
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="rounded-full border border-[#F7F1E8]/15 bg-[#F7F1E8]/[0.06] px-3 py-1 text-[11px] font-bold text-[#C7BCB0]">
                            ✓ Read on Air
                          </span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void deleteSubmission(item._id)}
                            className="rounded-xl border border-red-400/28 bg-red-950/35 px-3 py-1.5 text-xs font-bold text-red-200 transition hover:border-red-400/55 hover:bg-red-950/65 active:scale-[0.98] disabled:opacity-50"
                          >
                            {isBusy ? 'Deleting…' : 'Delete'}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}