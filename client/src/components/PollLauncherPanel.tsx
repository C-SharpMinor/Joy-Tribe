import { useState, type FormEvent } from 'react';
import type { CreatePollPayload, Poll } from '../types/joyTribe';

interface PollLauncherPanelProps {
  polls: Poll[];
  busyPollId: string | null;
  onCreatePoll: (payload: CreatePollPayload) => Promise<Poll>;
  onActivatePoll: (pollId: string) => Promise<void>;
  onClosePoll: (pollId: string) => Promise<void>;
}

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 4;

export function PollLauncherPanel({
  polls,
  busyPollId,
  onCreatePoll,
  onActivatePoll,
  onClosePoll,
}: PollLauncherPanelProps) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleOptionChange = (index: number, value: string) => {
    setOptions((prev) => prev.map((opt, idx) => (idx === index ? value : opt)));
  };

  const addOption = () => {
    if (options.length < MAX_OPTIONS) {
      setOptions((prev) => [...prev, '']);
    }
  };

  const removeOption = (index: number) => {
    if (options.length > MIN_OPTIONS) {
      setOptions((prev) => prev.filter((_, idx) => idx !== index));
    }
  };

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const trimmedQuestion = question.trim();
    const cleanedOptions = options.map((opt) => opt.trim()).filter(Boolean);

    if (!trimmedQuestion) {
      setFormError('Enter a poll question.');
      return;
    }

    if (cleanedOptions.length < MIN_OPTIONS) {
      setFormError('Fill in at least 2 poll options.');
      return;
    }

    setCreating(true);
    try {
      await onCreatePoll({
        question: trimmedQuestion,
        options: cleanedOptions,
      });
      setQuestion('');
      setOptions(['', '']);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to create poll.'
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <section className="flex flex-col rounded-2xl border border-stone-200 bg-white shadow-xs">
      <div className="border-b border-stone-200 px-4 py-3.5">
        <h2 className="text-base font-bold text-stone-900">Poll Launcher</h2>
        <p className="text-xs text-stone-500">
          Create polls and toggle each poll live or closed independently
        </p>
      </div>

      {/* Create Poll Form */}
      <form
        onSubmit={(e) => void handleCreate(e)}
        className="border-b border-stone-200 bg-stone-50/60 p-4"
      >
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="poll-question"
              className="text-xs font-semibold uppercase tracking-wide text-stone-600"
            >
              New Poll Question
            </label>
            <span className="text-xs tabular-nums text-stone-400">
              {question.length}/160
            </span>
          </div>
          <input
            id="poll-question"
            type="text"
            maxLength={160}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. Should couples share bank accounts?"
            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-600">
              Options ({options.length}/{MAX_OPTIONS})
            </span>
            {options.length < MAX_OPTIONS && (
              <button
                type="button"
                onClick={addOption}
                className="text-xs font-bold text-amber-700 hover:text-amber-800"
              >
                + Add Option
              </button>
            )}
          </div>

          {options.map((opt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                maxLength={80}
                value={opt}
                onChange={(e) => handleOptionChange(idx, e.target.value)}
                placeholder={`Option ${idx + 1}`}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
              {options.length > MIN_OPTIONS && (
                <button
                  type="button"
                  onClick={() => removeOption(idx)}
                  aria-label={`Remove option ${idx + 1}`}
                  className="rounded-lg border border-stone-300 px-2.5 py-2 text-xs font-bold text-stone-500 hover:bg-stone-100 hover:text-stone-800"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
          >
            {formError}
          </div>
        )}

        <button
          type="submit"
          disabled={creating}
          className="mt-3 w-full rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-stone-800 active:scale-[0.99] disabled:opacity-60"
        >
          {creating ? 'Creating...' : 'Create Poll Draft'}
        </button>
      </form>

      {/* Poll List */}
      <div className="max-h-[45vh] space-y-3 overflow-y-auto p-4">
        {polls.length === 0 ? (
          <p className="py-6 text-center text-xs text-stone-500">
            No polls yet. Create one above and click Go Live.
          </p>
        ) : (
          polls.map((poll) => {
            const totalVotes = poll.options.reduce(
              (sum, opt) => sum + opt.votes,
              0
            );
            const isBusy = busyPollId === poll._id;

            return (
              <article
                key={poll._id}
                className={`rounded-xl border p-3.5 ${
                  poll.isActive
                    ? 'border-amber-400 bg-amber-50/50'
                    : 'border-stone-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold leading-snug text-stone-900">
                    {poll.question}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                      poll.isActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {poll.isActive ? 'Live' : 'Closed'}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1.5">
                  {poll.options.map((opt) => {
                    const pct =
                      totalVotes > 0
                        ? Math.round((opt.votes / totalVotes) * 100)
                        : 0;
                    return (
                      <div key={opt._id} className="text-xs">
                        <div className="flex items-center justify-between text-stone-700">
                          <span className="truncate font-medium">
                            {opt.label}
                          </span>
                          <span className="shrink-0 tabular-nums font-semibold">
                            {opt.votes} ({pct}%)
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-200">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              poll.isActive ? 'bg-amber-500' : 'bg-stone-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] font-medium text-stone-500">
                    {totalVotes.toLocaleString()}{' '}
                    {totalVotes === 1 ? 'vote' : 'votes'}
                  </span>

                  <div className="mt-3 space-y-2 pt-1">
                  <span className="block text-[11px] font-medium text-stone-500">
                    {totalVotes.toLocaleString()}{' '}
                    {totalVotes === 1 ? 'vote' : 'votes'}
                  </span>

                  <div
                    role="group"
                    aria-label={`Status controls for ${poll.question}`}
                    className="grid grid-cols-2 gap-1.5 rounded-xl border border-stone-200 bg-stone-100 p-1"
                  >
                    <button
                      type="button"
                      aria-pressed={poll.isActive}
                      disabled={isBusy}
                      onClick={() => {
                        if (!poll.isActive) void onActivatePoll(poll._id);
                      }}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition disabled:opacity-60 ${
                        poll.isActive
                          ? 'translate-y-px cursor-default bg-emerald-600 text-white shadow-[inset_0_2px_5px_rgba(0,0,0,0.3)] ring-1 ring-emerald-700'
                          : 'bg-white text-stone-700 shadow-xs hover:bg-emerald-50 hover:text-emerald-700 active:translate-y-px'
                      }`}
                    >
                      {isBusy && !poll.isActive ? 'Activating...' : 'Go Live'}
                    </button>

                    <button
                      type="button"
                      aria-pressed={!poll.isActive}
                      disabled={isBusy}
                      onClick={() => {
                        if (poll.isActive) void onClosePoll(poll._id);
                      }}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition disabled:opacity-60 ${
                        !poll.isActive
                          ? 'translate-y-px cursor-default bg-stone-800 text-white shadow-[inset_0_2px_5px_rgba(0,0,0,0.4)] ring-1 ring-stone-950'
                          : 'bg-white text-stone-700 shadow-xs hover:bg-red-50 hover:text-red-700 active:translate-y-px'
                      }`}
                    >
                      {isBusy && poll.isActive ? 'Closing...' : 'Close Poll'}
                    </button>
                  </div>
                </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}