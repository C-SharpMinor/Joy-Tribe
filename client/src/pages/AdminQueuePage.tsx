import { useState } from 'react';
import { Link } from 'react-router';
import { IncomingQueuePanel } from '../components/IncomingQueuePanel';
import { useAdminDesk } from '../context/adminDeskContext';
import type { Submission } from '../types/joyTribe';

type QueueFilter = 'all' | 'live' | 'topics';

function isLiveType(item: Submission): boolean {
  return (
    item.type === 'live_question' ||
    item.type === 'shoutout' ||
    item.type === 'hot_take'
  );
}

export function AdminQueuePage() {
  const { pendingSubmissions, loading, busySubmissionIds, moderateSubmission } =
    useAdminDesk();

  const [filter, setFilter] = useState<QueueFilter>('all');

  const livePending = pendingSubmissions.filter(isLiveType);
  const topicsPending = pendingSubmissions.filter((item) => !isLiveType(item));

  const visibleSubmissions =
    filter === 'live'
      ? livePending
      : filter === 'topics'
        ? topicsPending
        : pendingSubmissions;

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

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E3A93B]">
            Producer Moderation
          </p>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="mt-1 text-3xl font-bold tracking-[-0.02em] text-[#F7F1E8] sm:text-4xl"
          >
            Incoming Queue
          </h1>
          <p className="mt-1.5 text-sm text-[#C7BCB0]">
            Approve live show messages to publish them straight to the Dashboard
            reader feed, or reject spam in one tap.
          </p>
        </div>

        {/* Filter Sub-Nav */}
        <div
          role="group"
          aria-label="Filter pending queue"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#F7F1E8]/14 bg-[#0D0A09]/70 p-1"
        >
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              filter === 'all'
                ? 'bg-[#E3A93B] text-[#110E0D]'
                : 'text-[#C7BCB0] hover:text-[#F7F1E8]'
            }`}
          >
            All ({pendingSubmissions.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('live')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              filter === 'live'
                ? 'bg-[#E04E36] text-[#FFFBF7]'
                : 'text-[#C7BCB0] hover:text-[#F7F1E8]'
            }`}
          >
            Live Show ({livePending.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('topics')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              filter === 'topics'
                ? 'bg-[#C92466] text-[#FFF8FA]'
                : 'text-[#C7BCB0] hover:text-[#F7F1E8]'
            }`}
          >
            Stories &amp; Topics ({topicsPending.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="h-48 animate-pulse rounded-3xl bg-[#1B1614]" />
          <div className="h-48 animate-pulse rounded-3xl bg-[#1B1614]" />
        </div>
      ) : (
        <IncomingQueuePanel
          submissions={visibleSubmissions}
          busyIds={busySubmissionIds}
          onModerate={moderateSubmission}
        />
      )}
    </div>
  );
}
