import { useState } from 'react';
import { castPollVote, isNetworkError } from '../lib/api';
import {
  getAllVotedPolls,
  saveVotedPoll,
  type VotedPollsMap,
} from '../lib/voteStorage';
import type { Poll } from '../types/joyTribe';

interface VoteErrorEntry {
  message: string;
  optionId: string;
}

type VoteErrorMap = Record<string, VoteErrorEntry>;

const VOTE_NETWORK_ERROR =
  "Your vote didn't go through. Check your internet connection and tap to retry";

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
      <div className="studio-glass-strong rounded-3xl p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-7">
        <div className="mt-2 h-6 w-3/4 animate-pulse rounded-lg bg-[#F7F1E8]/12" />
        <div className="mt-6 space-y-3">
          <div className="h-14 animate-pulse rounded-2xl bg-[#F7F1E8]/7" />
          <div className="h-14 animate-pulse rounded-2xl bg-[#F7F1E8]/7" />
          <div className="h-14 animate-pulse rounded-2xl bg-[#F7F1E8]/7" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-400/30 bg-red-950/45 p-7 text-center backdrop-blur-xl">
        <p className="text-sm font-medium leading-relaxed text-red-200">
          {error}
        </p>
        <button
          type="button"
          onClick={() => void onRetry()}
          className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#E3A93B] px-5 py-2.5 text-sm font-bold text-[#110E0D] transition hover:bg-[#F0BC56] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B]"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (polls.length === 0) {
    return (
      <div className="studio-glass-strong rounded-3xl p-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E3A93B]/30 bg-[#E3A93B]/10 text-[#E3A93B]">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 3v18h18" />
            <rect x="7" y="10" width="3" height="7" rx="1" />
            <rect x="13" y="6" width="3" height="11" rx="1" />
            <rect x="19" y="13" width="2" height="4" rx="1" />
          </svg>
        </div>
        <h3
          style={{ fontFamily: 'var(--font-display)' }}
          className="mt-5 text-2xl font-bold text-[#F7F1E8]"
        >
          No Live Polls Right Now
        </h3>
        <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-[#C7BCB0]">
          Stay right here. As soon as the studio launches a poll during the
          broadcast, it will appear automatically.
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
      const message = isNetworkError(err)
        ? VOTE_NETWORK_ERROR
        : err instanceof Error
          ? err.message
          : VOTE_NETWORK_ERROR;

      setVoteErrors((prev) => ({
        ...prev,
        [pollId]: { message, optionId },
      }));
    } finally {
      setSubmittingOptionId(null);
    }
  };

  return (
    <div className="space-y-5">
      {polls.map((poll) => {
        const votedOptionId = votedMap[poll._id] ?? null;
        const hasVoted = Boolean(votedOptionId);
        const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
        const pollError = voteErrors[poll._id] ?? null;

        return (
          <section
            key={poll._id}
            className="studio-glass-strong rounded-3xl p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-7"
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-xl font-bold leading-snug text-[#F7F1E8] sm:text-2xl"
              >
                {poll.question}
              </h3>
              <span className="shrink-0 pt-1 text-xs font-semibold text-[#C7BCB0] tabular-nums">
                {totalVotes.toLocaleString()}{' '}
                {totalVotes === 1 ? 'vote' : 'votes'}
              </span>
            </div>

            {pollError && (
              <div
                role="alert"
                className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/35 bg-red-950/55 px-4 py-3 text-sm text-red-200"
              >
                <span className="leading-snug">{pollError.message}</span>
                <button
                  type="button"
                  disabled={Boolean(submittingOptionId)}
                  onClick={() =>
                    void handleVote(poll._id, pollError.optionId)
                  }
                  className="shrink-0 rounded-xl bg-[#E3A93B] px-3.5 py-1.5 text-xs font-bold text-[#110E0D] transition hover:bg-[#F0BC56] disabled:opacity-60"
                >
                  Retry
                </button>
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
                      className="group flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] px-4 py-3.5 text-left text-sm font-semibold text-[#F7F1E8] transition-all duration-200 hover:border-[#E3A93B]/70 hover:bg-[#E3A93B]/12 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] disabled:opacity-60"
                    >
                      <span>{option.label}</span>
                      <span className="shrink-0 text-xs font-semibold text-[#E3A93B]">
                        {isSubmitting ? 'Voting…' : 'Vote'}
                      </span>
                    </button>
                  );
                }

                return (
                  <div
                    key={option._id}
                    className={`relative min-h-[54px] overflow-hidden rounded-2xl border px-4 py-3.5 ${
                      isSelected
                        ? 'border-[#E3A93B]/75 bg-[#E3A93B]/10'
                        : 'border-[#F7F1E8]/12 bg-[#F7F1E8]/[0.03]'
                    }`}
                  >
                    <div
                      className={`absolute inset-y-0 left-0 transition-all duration-500 ease-out ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#E3A93B]/35 to-[#E3A93B]/20'
                          : 'bg-[#F7F1E8]/10'
                      }`}
                      style={{ width: `${pct}%` }}
                      aria-hidden="true"
                    />
                    <div className="relative flex items-center justify-between gap-3">
                      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#F7F1E8]">
                        {option.label}
                        {isSelected && (
                          <span className="rounded-full bg-[#E3A93B] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#110E0D]">
                            Your vote
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 text-sm font-extrabold tabular-nums text-[#F7F1E8]">
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-5 text-center text-xs text-[#8F847A]">
              {hasVoted
                ? 'Vote recorded. Results update live as more viewers join in.'
                : 'Anonymous voting'}
            </p>
          </section>
        );
      })}
    </div>
  );
}