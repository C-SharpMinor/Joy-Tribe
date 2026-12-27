import { useEffect, useState, type FormEvent } from 'react';
import { isNetworkError } from '../lib/api';
import type { CreatePollPayload, Poll } from '../types/joyTribe';

interface CreatePollModalProps {
  onCreatePoll: (payload: CreatePollPayload) => Promise<Poll>;
  onClose: () => void;
  onGoToNotLive: () => void;
}

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 4;
const POLL_NETWORK_ERROR =
  "That didn't go through. Check your internet connection and retry";

export function CreatePollModal({
  onCreatePoll,
  onClose,
  onGoToNotLive,
}: CreatePollModalProps) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isRetryableError, setIsRetryableError] = useState(false);
  const [createdPoll, setCreatedPoll] = useState<Poll | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !creating) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [creating, onClose]);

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

  const submitPoll = async () => {
    setFormError(null);
    setIsRetryableError(false);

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

    const uniqueCount = new Set(cleanedOptions.map((o) => o.toLowerCase())).size;
    if (uniqueCount !== cleanedOptions.length) {
      setFormError('Poll options must be unique.');
      return;
    }

    setCreating(true);
    try {
      const poll = await onCreatePoll({
        question: trimmedQuestion,
        options: cleanedOptions,
      });
      setCreatedPoll(poll);
    } catch (err) {
      if (isNetworkError(err)) {
        setFormError(POLL_NETWORK_ERROR);
        setIsRetryableError(true);
      } else {
        setFormError(
          err instanceof Error ? err.message : 'Failed to create poll.'
        );
        setIsRetryableError(false);
      }
    } finally {
      setCreating(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitPoll();
  };

  return (
    <div
      id="create-poll-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-poll-modal-title"
      onClick={() => {
        if (!creating) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 py-6 backdrop-blur-[3px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="studio-glass-strong animate-studio-fade-up w-full max-w-lg rounded-3xl p-6 text-[#F7F1E8] shadow-[0_32px_84px_rgba(0,0,0,0.75)] sm:p-7"
      >
        {createdPoll ? (
          /* ============================================================
             Success State: Animated Green Checkmark + Required Guidance
             ============================================================ */
          <div className="py-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 animate-checkmark-pop">
              <svg
                width="48"
                height="48"
                viewBox="0 0 52 52"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="26"
                  cy="26"
                  r="23"
                  stroke="#22C55E"
                  strokeWidth="3"
                  className="animate-checkmark-circle"
                />
                <path
                  d="M15.5 26.5L22.5 33.5L36.5 19.5"
                  stroke="#22C55E"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-checkmark-tick"
                />
              </svg>
            </div>

            <h2
              id="create-poll-modal-title"
              style={{ fontFamily: 'var(--font-display)' }}
              className="mt-5 text-2xl font-bold text-[#F7F1E8]"
            >
              Poll Created
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-emerald-200">
              Poll created but not made live. Please go to the Not Live section
              to activate the poll.
            </p>

            <div className="mt-4 rounded-2xl border border-[#F7F1E8]/12 bg-[#0D0A09]/65 px-4 py-3 text-xs text-[#C7BCB0]">
              &ldquo;{createdPoll.question}&rdquo;
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl border border-[#F7F1E8]/16 bg-[#F7F1E8]/[0.04] px-5 py-2.5 text-xs font-bold text-[#F7F1E8] transition hover:bg-[#F7F1E8]/10"
              >
                Close
              </button>
              <button
                type="button"
                onClick={onGoToNotLive}
                className="min-h-[44px] rounded-xl bg-[#E3A93B] px-5 py-2.5 text-xs font-extrabold text-[#110E0D] transition hover:bg-[#F0BC56]"
              >
                Go to Not Live
              </button>
            </div>
          </div>
        ) : (
          /* ============================================================
             Create Poll Form State
             ============================================================ */
          <>
            <div className="flex items-start justify-between gap-3">
              <h2
                id="create-poll-modal-title"
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-2xl font-bold text-[#F7F1E8]"
              >
                Create a Poll
              </h2>

              <button
                type="button"
                disabled={creating}
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F7F1E8]/15 bg-[#F7F1E8]/[0.05] text-sm font-bold text-[#C7BCB0] transition hover:border-[#F7F1E8]/35 hover:text-[#F7F1E8] disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="modal-poll-question"
                    className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7BCB0]"
                  >
                    Poll Question
                  </label>
                  <span className="text-xs font-semibold tabular-nums text-[#8F847A]">
                    {question.length}/160
                  </span>
                </div>
                <input
                  id="modal-poll-question"
                  type="text"
                  autoFocus
                  maxLength={160}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g. Should couples share bank accounts?"
                  className="mt-2 w-full rounded-2xl border border-[#F7F1E8]/15 bg-[#0D0A09]/80 px-4 py-3 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:border-[#E3A93B] focus:bg-[#0D0A09] focus:outline-none focus:ring-2 focus:ring-[#E3A93B]/25"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7BCB0]">
                    Options ({options.length}/{MAX_OPTIONS})
                  </span>
                  {options.length < MAX_OPTIONS && (
                    <button
                      type="button"
                      onClick={addOption}
                      className="text-xs font-bold text-[#E3A93B] transition hover:text-[#F0BC56]"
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
                      className="w-full rounded-xl border border-[#F7F1E8]/15 bg-[#0D0A09]/80 px-3.5 py-2.5 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:border-[#E3A93B] focus:bg-[#0D0A09] focus:outline-none focus:ring-2 focus:ring-[#E3A93B]/25"
                    />
                    {options.length > MIN_OPTIONS && (
                      <button
                        type="button"
                        onClick={() => removeOption(idx)}
                        aria-label={`Remove option ${idx + 1}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F7F1E8]/15 bg-[#F7F1E8]/[0.04] text-xs font-bold text-[#C7BCB0] transition hover:border-red-400/45 hover:text-red-300"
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
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/35 bg-red-950/60 px-4 py-3 text-xs font-medium text-red-200"
                >
                  <span className="leading-snug">{formError}</span>
                  {isRetryableError && (
                    <button
                      type="button"
                      disabled={creating}
                      onClick={() => void submitPoll()}
                      className="shrink-0 rounded-xl bg-[#E3A93B] px-3 py-1.5 text-xs font-extrabold text-[#110E0D] transition hover:bg-[#F0BC56] disabled:opacity-60"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={creating}
                  onClick={onClose}
                  className="min-h-[44px] rounded-xl border border-[#F7F1E8]/16 bg-[#F7F1E8]/[0.04] px-4 py-2.5 text-xs font-bold text-[#C7BCB0] transition hover:bg-[#F7F1E8]/10 hover:text-[#F7F1E8] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="min-h-[44px] rounded-xl bg-[#E3A93B] px-5 py-2.5 text-xs font-extrabold text-[#110E0D] transition hover:bg-[#F0BC56] active:scale-[0.99] disabled:opacity-60"
                >
                  {creating ? 'Creating Poll…' : 'Create Poll'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
