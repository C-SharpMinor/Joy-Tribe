import type {
    ModerationStatus,
    Submission,
    SubmissionType,
  } from '../types/joyTribe';
  
  interface ReaderPanelProps {
    submissions: Submission[];
    busyIds: string[];
    highlightedIds: string[];
    isFocusMode: boolean;
    onModerate: (id: string, status: ModerationStatus) => Promise<void>;
  }
  
  const READER_LABELS: Record<SubmissionType, string> = {
    live_question: 'GUEST QUESTION',
    shoutout: 'SHOUTOUT / BIRTHDAY',
    hot_take: 'HOT TAKE',
    topic_idea: 'TOPIC IDEA',
    browns_couch: "BROWN'S COUCH",
  };
  
  export function ReaderPanel({
    submissions,
    busyIds,
    highlightedIds,
    isFocusMode,
    onModerate,
  }: ReaderPanelProps) {
    return (
      <section className="flex flex-col rounded-2xl border border-stone-800 bg-stone-950 text-white shadow-lg">
        <div className="flex items-center justify-between border-b border-stone-800 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <h2 className="text-base font-extrabold tracking-tight text-white">
                J&apos;s Reader Panel
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-stone-400">
              Approved on-air cards only — ready to read aloud
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold tabular-nums text-emerald-300">
            {submissions.length} ready
          </span>
        </div>
  
        <div
          className={`space-y-4 overflow-y-auto p-5 ${
            isFocusMode ? 'max-h-[80vh]' : 'max-h-[70vh]'
          }`}
        >
          {submissions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-700 bg-stone-900/60 px-6 py-14 text-center">
              <p className="text-base font-semibold text-stone-200">
                Waiting for approved cards
              </p>
              <p className="mt-1.5 text-sm text-stone-400">
                When a producer clicks Approve, the message flashes straight onto
                this screen.
              </p>
            </div>
          ) : (
            submissions.map((item) => {
              const isBusy = busyIds.includes(item._id);
              const isFresh = highlightedIds.includes(item._id);
              const sender = item.isAnonymous ? 'Anonymous' : item.senderName;
  
              return (
                <article
                  key={item._id}
                  className={`rounded-2xl border p-5 transition-all duration-300 ${
                    isFresh
                      ? 'border-amber-400 bg-stone-900 ring-2 ring-amber-400/50'
                      : 'border-stone-800 bg-stone-900'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-amber-400/15 px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-amber-300">
                        {READER_LABELS[item.type]}
                      </span>
                      {isFresh && (
                        <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-stone-950">
                          New
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-stone-300">
                      {sender}
                      {item.location ? ` · ${item.location}` : ''}
                    </span>
                  </div>
  
                  <p
                    className={`mt-4 whitespace-pre-wrap font-semibold leading-snug text-white ${
                      isFocusMode ? 'text-2xl' : 'text-lg'
                    }`}
                  >
                    &ldquo;{item.content}&rdquo;
                  </p>
  
                  <div className="mt-5 flex items-center justify-end">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onModerate(item._id, 'read')}
                      className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-stone-950 transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50"
                    >
                      {isBusy ? 'Updating...' : '✓ Mark as Read'}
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