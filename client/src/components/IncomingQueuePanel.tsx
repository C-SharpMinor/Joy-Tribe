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
      style: 'bg-blue-100 text-blue-800',
    },
    shoutout: {
      label: 'Shoutout',
      style: 'bg-pink-100 text-pink-800',
    },
    hot_take: {
      label: 'Hot Take',
      style: 'bg-orange-100 text-orange-800',
    },
    topic_idea: {
      label: 'Topic Request',
      style: 'bg-purple-100 text-purple-800',
    },
    browns_couch: {
      label: "Brown's Couch",
      style: 'bg-amber-100 text-amber-900',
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
    return (
      <section className="flex flex-col rounded-2xl border border-stone-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3.5">
          <div>
            <h2 className="text-base font-bold text-stone-900">Incoming Queue</h2>
            <p className="text-xs text-stone-500">
              Unmoderated viewer messages awaiting producer approval
            </p>
          </div>
          <span className="rounded-full bg-stone-900 px-2.5 py-1 text-xs font-bold tabular-nums text-white">
            {submissions.length}
          </span>
        </div>
  
        <div className="max-h-[70vh] space-y-3 overflow-y-auto p-4">
          {submissions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 px-4 py-10 text-center">
              <p className="text-sm font-semibold text-stone-700">
                Queue is clear
              </p>
              <p className="mt-1 text-xs text-stone-500">
                New viewer questions and shoutouts will pop in here automatically.
              </p>
            </div>
          ) : (
            submissions.map((item) => {
              const meta = TYPE_META[item.type];
              const isBusy = busyIds.includes(item._id);
              const sender = item.isAnonymous ? 'Anonymous' : item.senderName;
  
              return (
                <article
                  key={item._id}
                  className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 transition hover:border-stone-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.style}`}
                      >
                        {meta.label}
                      </span>
                      {item.category && (
                        <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                          {item.category}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-stone-400">
                      {formatTime(item.createdAt)}
                    </span>
                  </div>
  
                  <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-stone-900">
                    {item.content}
                  </p>
  
                  <p className="mt-2 text-xs font-medium text-stone-500">
                    {sender}
                    {item.location ? ` · ${item.location}` : ''}
                  </p>
  
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onModerate(item._id, 'approved')}
                      className="rounded-lg bg-emerald-600 px-2.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onModerate(item._id, 'read')}
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 active:scale-[0.98] disabled:opacity-50"
                    >
                      Mark Read
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onModerate(item._id, 'rejected')}
                      className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 active:scale-[0.98] disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    );
  }