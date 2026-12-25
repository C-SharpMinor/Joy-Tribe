import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useAdminDesk } from '../context/adminDeskContext';
import {
  TOPIC_CATEGORIES,
  type AsyncSubmissionType,
  type SubmissionStatus,
  type TopicCategory,
} from '../types/joyTribe';

type CategoryFilter = 'All' | TopicCategory;

const STATUS_BADGE: Record<SubmissionStatus, string> = {
  pending: 'border-[#F7F1E8]/18 bg-[#F7F1E8]/[0.06] text-[#C7BCB0]',
  approved: 'border-emerald-400/35 bg-emerald-950/55 text-emerald-300',
  read: 'border-sky-400/35 bg-sky-950/50 text-sky-200',
  rejected: 'border-red-400/35 bg-red-950/55 text-red-200',
};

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

export function AdminTopicsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { submissions, loading, busySubmissionIds, moderateSubmission } =
    useAdminDesk();

  const activeType: AsyncSubmissionType =
    searchParams.get('type') === 'topic_idea' ? 'topic_idea' : 'browns_couch';

  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('All');

  const isTopicRequest = activeType === 'topic_idea';

  // Strictly scoped to the chosen bar type (rejected submissions excluded).
  const typedSubmissions = submissions.filter(
    (item) => item.type === activeType && item.status !== 'rejected'
  );

  const visibleSubmissions =
    selectedCategory === 'All'
      ? typedSubmissions
      : typedSubmissions.filter(
          (item) => (item.category ?? 'Other') === selectedCategory
        );

  const switchType = (nextType: AsyncSubmissionType) => {
    setSelectedCategory('All');
    setSearchParams({ type: nextType }, { replace: true });
  };

  const categoryNavItems: CategoryFilter[] = ['All', ...TOPIC_CATEGORIES];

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

      {/* Header + Contextual Type Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p
            className={`text-[11px] font-bold uppercase tracking-[0.22em] ${
              isTopicRequest ? 'text-[#F07AA7]' : 'text-[#E3A93B]'
            }`}
          >
            {isTopicRequest
              ? 'Episode Topic Pitches'
              : "Confidential Brown's Couch Stories"}
          </p>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="mt-1 text-3xl font-bold tracking-[-0.02em] text-[#F7F1E8] sm:text-4xl"
          >
            {isTopicRequest ? 'Show Topic Requests' : "Brown's Couch Stories"}
          </h1>
          <p className="mt-1.5 text-sm text-[#C7BCB0]">
            Showing strictly{' '}
            {isTopicRequest ? 'Show Topic Requests' : "Brown's Couch stories"} (
            {typedSubmissions.length.toLocaleString()} total, rejected
            excluded).
          </p>
        </div>

        {/* Clean Type Pivot Switcher */}
        <div
          role="group"
          aria-label="Switch submission type"
          className="inline-flex rounded-2xl border border-[#F7F1E8]/14 bg-[#0D0A09]/70 p-1"
        >
          <button
            type="button"
            onClick={() => switchType('browns_couch')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              !isTopicRequest
                ? 'bg-[#E3A93B] text-[#110E0D]'
                : 'text-[#C7BCB0] hover:text-[#F7F1E8]'
            }`}
          >
            Brown&apos;s Couch
          </button>
          <button
            type="button"
            onClick={() => switchType('topic_idea')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              isTopicRequest
                ? 'bg-[#C92466] text-[#FFF8FA]'
                : 'text-[#C7BCB0] hover:text-[#F7F1E8]'
            }`}
          >
            Topic Requests
          </button>
        </div>
      </div>

      {/* Category Sub-Navs: All | Marriage | Culture | Parenting | Career | Other */}
      <nav
        aria-label="Topic categories"
        className="flex flex-wrap items-center gap-2 border-b border-[#F7F1E8]/12 pb-4"
      >
        {categoryNavItems.map((cat) => {
          const isSelected = selectedCategory === cat;
          const count =
            cat === 'All'
              ? typedSubmissions.length
              : typedSubmissions.filter(
                  (item) => (item.category ?? 'Other') === cat
                ).length;

          return (
            <button
              key={cat}
              id={`topic-category-tab-${cat.toLowerCase()}`}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedCategory(cat)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                isSelected
                  ? isTopicRequest
                    ? 'border-[#C92466] bg-[#C92466] text-[#FFF8FA]'
                    : 'border-[#E3A93B] bg-[#E3A93B] text-[#110E0D]'
                  : 'border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] text-[#C7BCB0] hover:border-[#F7F1E8]/32 hover:text-[#F7F1E8]'
              }`}
            >
              <span>{cat}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                  isSelected
                    ? isTopicRequest
                      ? 'bg-black/25 text-white'
                      : 'bg-black/15 text-[#110E0D]'
                    : 'bg-[#F7F1E8]/10 text-[#F7F1E8]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Submissions Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-44 animate-pulse rounded-3xl bg-[#1B1614]" />
          <div className="h-44 animate-pulse rounded-3xl bg-[#1B1614]" />
        </div>
      ) : visibleSubmissions.length === 0 ? (
        <div className="studio-glass-strong rounded-3xl px-6 py-14 text-center">
          <p
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-2xl font-bold text-[#F7F1E8]"
          >
            No {isTopicRequest ? 'Topic Requests' : "Brown's Couch Stories"}{' '}
            {selectedCategory !== 'All' ? `in ${selectedCategory}` : 'Yet'}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#C7BCB0]">
            New viewer submissions will stream into this category automatically
            as they arrive.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleSubmissions.map((item) => {
            const isBusy = busySubmissionIds.includes(item._id);
            const sender = item.isAnonymous ? 'Anonymous' : item.senderName;
            const categoryLabel = item.category ?? 'Other';

            return (
              <article
                key={item._id}
                className="studio-glass-strong flex flex-col justify-between rounded-3xl p-6 shadow-[0_18px_46px_rgba(0,0,0,0.4)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          isTopicRequest
                            ? 'border-[#C92466]/45 bg-[#C92466]/18 text-[#F48DB4]'
                            : 'border-[#E3A93B]/40 bg-[#E3A93B]/15 text-[#E3A93B]'
                        }`}
                      >
                        {categoryLabel}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          STATUS_BADGE[item.status]
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <span className="text-xs font-medium text-[#8F847A]">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#F7F1E8] sm:text-[15px]">
                    &ldquo;{item.content}&rdquo;
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F7F1E8]/10 pt-4">
                  <p className="text-xs font-semibold text-[#C7BCB0]">
                    — {sender}
                    {item.location ? ` · ${item.location}` : ''}
                  </p>

                  <div className="flex items-center gap-2">
                    {item.status !== 'read' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void moderateSubmission(item._id, 'read')}
                        className="rounded-xl border border-[#F7F1E8]/16 bg-[#F7F1E8]/[0.05] px-3 py-1.5 text-xs font-bold text-[#F7F1E8] transition hover:border-emerald-400/50 hover:text-emerald-300 disabled:opacity-50"
                      >
                        Mark Read
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void moderateSubmission(item._id, 'rejected')
                      }
                      className="rounded-xl border border-red-400/25 bg-red-950/35 px-3 py-1.5 text-xs font-bold text-red-200 transition hover:border-red-400/55 hover:bg-red-950/65 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}