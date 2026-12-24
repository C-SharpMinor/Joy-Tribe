import type {
    SubmissionStatus,
    TopicCategory,
    TopicCategorySummary,
  } from '../types/joyTribe';
  
  interface TopicCategoryCardProps {
    group: TopicCategorySummary;
    isExpanded: boolean;
    onToggle: () => void;
  }
  
  const CATEGORY_ACCENT: Record<TopicCategory, string> = {
    Marriage: 'bg-rose-100 text-rose-800',
    Culture: 'bg-amber-100 text-amber-900',
    Parenting: 'bg-emerald-100 text-emerald-800',
    Career: 'bg-blue-100 text-blue-800',
    Other: 'bg-stone-200 text-stone-700',
  };
  
  const STATUS_STYLE: Record<SubmissionStatus, string> = {
    pending: 'bg-stone-200 text-stone-700',
    approved: 'bg-emerald-100 text-emerald-800',
    read: 'bg-blue-100 text-blue-800',
    rejected: 'bg-red-100 text-red-700',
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
  
  export function TopicCategoryCard({
    group,
    isExpanded,
    onToggle,
  }: TopicCategoryCardProps) {
    const storyCount = group.submissions.filter(
      (item) => item.type === 'browns_couch'
    ).length;
    const topicCount = group.submissions.filter(
      (item) => item.type === 'topic_idea'
    ).length;
  
    return (
      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:border-stone-300">
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-stone-50"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  CATEGORY_ACCENT[group.category]
                }`}
              >
                {group.category}
              </span>
              <span className="text-xs font-medium text-stone-500">
                {storyCount} {storyCount === 1 ? 'story' : 'stories'} ·{' '}
                {topicCount} {topicCount === 1 ? 'topic' : 'topics'}
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold tabular-nums text-stone-900">
              {group.count}{' '}
              <span className="text-sm font-semibold text-stone-500">
                {group.count === 1 ? 'submission' : 'submissions'}
              </span>
            </p>
          </div>
  
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-bold text-stone-700">
            {isExpanded ? 'Hide Quotes' : 'View Quotes'}
            <span
              aria-hidden="true"
              className={`inline-block transition-transform duration-200 ${
                isExpanded ? 'rotate-180' : ''
              }`}
            >
              ▾
            </span>
          </span>
        </button>
  
        {isExpanded && (
          <div className="border-t border-stone-200 bg-stone-50/60 p-4">
            {group.submissions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-stone-300 bg-white px-4 py-6 text-center text-xs text-stone-500">
                No stories or topic requests in {group.category} yet.
              </p>
            ) : (
              <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
                {group.submissions.map((item) => {
                  const sender = item.isAnonymous ? 'Anonymous' : item.senderName;
                  const isStory = item.type === 'browns_couch';
  
                  return (
                    <article
                      key={item._id}
                      className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              isStory
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-purple-100 text-purple-800'
                            }`}
                          >
                            {isStory ? "Brown's Couch" : 'Topic Request'}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              STATUS_STYLE[item.status]
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium text-stone-400">
                          {formatDateTime(item.createdAt)}
                        </span>
                      </div>
  
                      <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-stone-900">
                        &ldquo;{item.content}&rdquo;
                      </p>
  
                      <p className="mt-2 text-xs font-medium text-stone-500">
                        — {sender}
                        {item.location ? ` · ${item.location}` : ''}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    );
  }