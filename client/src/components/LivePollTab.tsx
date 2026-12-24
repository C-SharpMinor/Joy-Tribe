import { useState } from 'react';
import { castPollVote } from '../lib/api';
import {
  getAllVotedPolls,
  saveVotedPoll,
  type VotedPollsMap,
} from '../lib/voteStorage';
import type { Poll } from '../types/joyTribe';

type VoteErrorMap = Record<string, string>;

interface LivePollTabProps {
  polls: Poll[];
  loading: boolean;
  error: string | null;
  onPollUpdated: (poll: Poll) => void;
  onRetry: () => Promise<void>;
}

export function LivePollTab({
  polls,
  loading,
  error,
  onPollUpdated,
  onRetry,
}: LivePollTabProps) {
  const [votedMap, setVotedMap] = useState<VotedPollsMap>(() =>
    getAllVotedPolls()
  );
  const [submittingOptionId, setSubmittingOptionId] = useState<string | null>(
    null
  );
  const [voteErrors, setVoteErrors] = useState<VoteErrorMap>({});

  if (loading) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="h-5 w-2/3 animate-pulse rounded bg-stone-200" />
        <div className="mt-5 space-y-3">
          <div className="h-12 animate-pulse rounded-xl bg-stone-100" />
          <div className="h-12 animate-pulse rounded-xl bg-stone-100" />
          <div className="h-12 animate-pulse rounded-xl bg-stone-100" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-medium text-red-800">{error}</p>
        <button
          type="button"
          onClick={() => void onRetry()}
          className="mt-4 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (polls.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-xl">
          📊
        </div>
        <h2 className="mt-4 text-lg font-bold text-stone-900">
          No Live Polls Right Now
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Stay on this page—when the studio launches a poll, it will pop up here
          automatically.
        </p>
      </div>
    );
  }

  const handleVote = async (pollId: string, optionId: string) => {
    if (votedMap[pollId] || submittingOptionId) return;

    setSubmittingOptionId(optionId);
    setVoteErrors((prev) => {
      const next = { ...prev };
      delete next[pollId];
      return next;
    });

    try {
      const updatedPoll = await castPollVote(pollId, optionId);
      setVotedMap(saveVotedPoll(pollId, optionId));
      onPollUpdated(updatedPoll);
    } catch (err) {
      setVoteErrors((prev) => ({
        ...prev,
        [pollId]:
          err instanceof Error ? err.message : 'Could not record your vote.',
      }));
    } finally {
      setSubmittingOptionId(null);
    }
  };

  return (
    <div className="space-y-4">
      {polls.map((poll) => {
        const votedOptionId = votedMap[poll._id] ?? null;
        const hasVoted = Boolean(votedOptionId);
        const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
        const pollError = voteErrors[poll._id] ?? null;

        return (
          <section
            key={poll._id}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-600" />
                Live Poll
              </span>
              <span className="text-xs font-medium text-stone-500">
                {totalVotes.toLocaleString()}{' '}
                {totalVotes === 1 ? 'vote' : 'votes'}
              </span>
            </div>

            <h2 className="mt-3 text-lg font-bold leading-snug text-stone-900">
              {poll.question}
            </h2>

            {pollError && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              >
                {pollError}
              </div>
            )}

            <div className="mt-5 space-y-3">
              {poll.options.map((option) => {
                const pct =
                  totalVotes > 0
                    ? Math.round((option.votes / totalVotes) * 100)
                    : 0;
                const isSelected = votedOptionId === option._id;
                const isSubmitting = submittingOptionId === option._id;

                if (!hasVoted) {
                  return (
                    <button
                      key={option._id}
                      type="button"
                      disabled={Boolean(submittingOptionId)}
                      onClick={() => void handleVote(poll._id, option._id)}
                      className="flex w-full items-center justify-between rounded-xl border-2 border-stone-200 bg-stone-50 px-4 py-3.5 text-left text-sm font-semibold text-stone-900 transition active:scale-[0.99] hover:border-amber-500 hover:bg-amber-50/60 disabled:opacity-60"
                    >
                      <span>{option.label}</span>
                      <span className="text-xs font-medium text-amber-700">
                        {isSubmitting ? 'Voting...' : 'Tap to vote'}
                      </span>
                    </button>
                  );
                }

                return (
                  <div
                    key={option._id}
                    className={`relative overflow-hidden rounded-xl border px-4 py-3.5 ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/40'
                        : 'border-stone-200 bg-stone-50/60'
                    }`}
                  >
                    <div
                      className={`absolute inset-y-0 left-0 transition-all duration-500 ease-out ${
                        isSelected ? 'bg-amber-300/45' : 'bg-stone-200/70'
                      }`}
                      style={{ width: `${pct}%` }}
                      aria-hidden="true"
                    />
                    <div className="relative flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm font-semibold text-stone-900">
                        {option.label}
                        {isSelected && (
                          <span className="rounded-full bg-amber-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                            Your vote
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 text-sm font-bold tabular-nums text-stone-900">
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-center text-xs text-stone-500">
              {hasVoted
                ? 'Vote recorded! Results update live as more viewers vote.'
                : '1-tap anonymous voting—no login required.'}
            </p>
          </section>
        );
      })}
    </div>
  );
}