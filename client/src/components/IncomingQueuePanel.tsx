import type {
  ModerationStatus,
  Submission,
  SubmissionType,
} from '../types/joyTribe';

interface IncomingQueuePanelProps {
  submissions: Submission[];
  busyIds: string[];
  onModerate: (id: string, status: ModerationStatus) => Promise<void>;
}

const TYPE_META: Record<SubmissionType, { label: string; style: string }> = {
  live_question: {
    label: 'Guest Question',
    style: 'border-[#E3A93B]/40 bg-[#E3A93B]/15 text-[#E3A93B]',
  },
  shoutout: {
    label: 'Shoutout',
    style: 'border-[#E04E36]/40 bg-[#E04E36]/15 text-[#F48A77]',
  },
  hot_take: {
    label: 'Hot Take',
    style: 'border-[#C92466]/45 bg-[#C92466]/18 text-[#F48DB4]',
  },
  topic_idea: {
    label: 'Topic Request',
    style: 'border-[#C92466]/45 bg-[#C92466]/18 text-[#F48DB4]',
  },
  browns_couch: {
    label: "Brown's Couch",
    style: 'border-[#E3A93B]/40 bg-[#E3A93B]/15 text-[#E3A93B]',
  },
};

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

export function IncomingQueuePanel({
  submissions,
  busyIds,
  onModerate,
}: IncomingQueuePanelProps) {
  if (submissions.length === 0) {
    return (
      <div className="studio-glass-strong rounded-3xl px-6 py-14 text-center">
        <p
          style={{ fontFamily: 'var(--font-display)' }}
          className="text-2xl font-bold text-[#F7F1E8]"
        >
          Incoming Queue is Clear
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#C7BCB0]">
          New viewer questions, shoutouts, hot takes, and stories will stream in
          here automatically as viewers submit them.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {submissions.map((item) => {
        const meta = TYPE_META[item.type];
        const isBusy = busyIds.includes(item._id);
        const sender = item.isAnonymous ? 'Anonymous' : item.senderName;
        const isStoryOrTopic =
          item.type === 'browns_couch' || item.type === 'topic_idea';

        return (
          <article
            key={item._id}
            className="studio-glass-strong flex flex-col justify-between rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.42)] transition hover:border-[#F7F1E8]/24"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-0.5 text-[11px] font-bold ${meta.style}`}
                  >
                    {meta.label}
                  </span>
                  {item.category && (
                    <span className="rounded-full border border-[#F7F1E8]/15 bg-[#F7F1E8]/[0.06] px-2.5 py-0.5 text-[11px] font-semibold text-[#C7BCB0]">
                      {item.category}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium text-[#8F847A]">
                  {formatTime(item.createdAt)}
                </span>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-[#F7F1E8]">
                {item.content}
              </p>

              <p className="mt-3 text-xs font-semibold text-[#C7BCB0]">
                — {sender}
                {item.location ? ` · ${item.location}` : ''}
              </p>
            </div>

            <div
              className={`mt-5 grid gap-2.5 border-t border-[#F7F1E8]/10 pt-4 ${
                isStoryOrTopic ? 'grid-cols-2' : 'grid-cols-3'
              }`}
            >
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void onModerate(item._id, 'approved')}
                className="min-h-[42px] rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-[#0B1610] transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50"
              >
                Approve
              </button>
              {!isStoryOrTopic && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void onModerate(item._id, 'read')}
                  className="min-h-[42px] rounded-xl border border-[#F7F1E8]/16 bg-[#F7F1E8]/[0.05] px-3 py-2 text-xs font-bold text-[#F7F1E8] transition hover:bg-[#F7F1E8]/12 active:scale-[0.98] disabled:opacity-50"
                >
                  Mark Read
                </button>
              )}
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void onModerate(item._id, 'rejected')}
                className="min-h-[42px] rounded-xl border border-red-400/30 bg-red-950/40 px-3 py-2 text-xs font-bold text-red-200 transition hover:border-red-400/55 hover:bg-red-950/70 active:scale-[0.98] disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}