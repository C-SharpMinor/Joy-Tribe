import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createSubmission, isNetworkError } from '../lib/api';
import {
  TOPIC_CATEGORIES,
  type AsyncSubmissionType,
  type TopicCategory,
} from '../types/joyTribe';
import { CrossFadeIcon } from './CrossFadeIcon';

const MAX_LENGTH = 500;
const SUCCESS_RESET_MS = 2800;
const FORM_NETWORK_ERROR =
  "That didn't go through. Check your internet connection and retry";

interface TopicsTabProps {
  /** When provided (e.g., from BrownsCouchPage), controls the active submission type and hides the redundant internal toggle. */
  selectedType?: AsyncSubmissionType;
  /** Visual accent harmonized with the active backdrop photo. */
  accent?: 'gold' | 'rose';
  /** 'card' renders a standalone studio card (desktop); 'inline-flow' blends seamlessly into the mobile page flow. */
  variant?: 'card' | 'inline-flow';
}

export function TopicsTab({
  selectedType,
  accent = 'gold',
  variant = 'card',
}: TopicsTabProps = {}) {
  const [internalType, setInternalType] =
    useState<AsyncSubmissionType>('browns_couch');
  const type = selectedType ?? internalType;
  const isControlled = selectedType !== undefined;

  const [category, setCategory] = useState<TopicCategory>('Marriage');
  const [content, setContent] = useState('');
  const [senderName, setSenderName] = useState('');
  const [location, setLocation] = useState('');
  const [anonymousByType, setAnonymousByType] = useState<
    Record<AsyncSubmissionType, boolean>
  >({
    browns_couch: true,
    topic_idea: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRetryableError, setIsRetryableError] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [pulseCount, setPulseCount] = useState(0);

  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const clearSuccess = () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setSuccessMessage(null);
  };

  const isAnonymous = anonymousByType[type];
  const remaining = MAX_LENGTH - content.length;
  const isRose = accent === 'rose';
  const isInlineFlow = variant === 'inline-flow';
  const isConfirmed = Boolean(successMessage);

  const toggleAnonymous = () => {
    setAnonymousByType((prev) => ({
      ...prev,
      [type]: !prev[type],
    }));
  };

  const submitEntry = async () => {
    setError(null);
    setIsRetryableError(false);
    clearSuccess();

    const trimmed = content.trim();
    if (!trimmed) {
      setError('Please write your topic or story before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      await createSubmission({
        type,
        category,
        content: trimmed,
        senderName: isAnonymous ? undefined : senderName.trim() || undefined,
        location: location.trim() || undefined,
        isAnonymous,
      });

      setContent('');
      setPulseCount((c) => c + 1);
      setSuccessMessage(
        type === 'browns_couch'
          ? 'Thank you for sharing!'
          : 'Thank you! Our producers review every suggestion.'
      );

      resetTimerRef.current = window.setTimeout(() => {
        resetTimerRef.current = null;
        setSuccessMessage(null);
      }, SUCCESS_RESET_MS);
    } catch (err) {
      if (isNetworkError(err)) {
        setError(FORM_NETWORK_ERROR);
        setIsRetryableError(true);
      } else {
        setError(
          err instanceof Error ? err.message : FORM_NETWORK_ERROR
        );
        setIsRetryableError(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitEntry();
  };

  const focusClasses = isRose
    ? 'focus:border-[#C92466] focus:ring-[#C92466]/25'
    : 'focus:border-[#E3A93B] focus:ring-[#E3A93B]/25';

  const containerClasses = isInlineFlow
    ? 'rounded-3xl border border-[#F7F1E8]/14 bg-[#110E0D]/62 p-5 backdrop-blur-xl'
    : 'studio-glass-strong rounded-3xl p-5 shadow-[0_28px_72px_rgba(0,0,0,0.6)] sm:p-7';

  const defaultButtonLabel =
    type === 'browns_couch'
      ? "Send Brown's Couch Story"
      : 'Submit Topic Request';

  return (
    <form onSubmit={handleSubmit} className={containerClasses}>
      <p
        className={`text-[11px] font-bold uppercase tracking-[0.2em] ${
          isRose ? 'text-[#F07AA7]' : 'text-[#E3A93B]'
        }`}
      >
        {type === 'browns_couch'
          ? 'Confidential Storytelling'
          : 'Shape Upcoming Episodes'}
      </p>
      <h2
        style={{ fontFamily: 'var(--font-display)' }}
        className="mt-1.5 text-2xl font-bold tracking-[-0.015em] text-[#F7F1E8] sm:text-3xl"
      >
        {type === 'browns_couch'
          ? "Brown's Couch Story"
          : 'Show Topic Request'}
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-[#E4DAD0] sm:text-sm">
        {type === 'browns_couch'
          ? "Share a personal dilemma or life story for Morayo & Brown's Couch to unpack with empathy."
          : 'Pitch the bold conversation, guest angle, or societal issue you want on The Morayo Show.'}
      </p>

      {/* Fallback type toggle (only rendered if used outside BrownsCouchPage) */}
      {!isControlled && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={type === 'browns_couch'}
            onClick={() => {
              setInternalType('browns_couch');
              clearSuccess();
            }}
            className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
              type === 'browns_couch'
                ? 'border-[#E3A93B] bg-[#E3A93B] text-[#110E0D]'
                : 'border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] text-[#C7BCB0] hover:border-[#E3A93B]/50'
            }`}
          >
            Brown&apos;s Couch Story
          </button>
          <button
            type="button"
            aria-pressed={type === 'topic_idea'}
            onClick={() => {
              setInternalType('topic_idea');
              clearSuccess();
            }}
            className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
              type === 'topic_idea'
                ? 'border-[#C92466] bg-[#C92466] text-[#FFF8FA]'
                : 'border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] text-[#C7BCB0] hover:border-[#C92466]/50'
            }`}
          >
            Show Topic Request
          </button>
        </div>
      )}

      {/* Category pills */}
      <div className="mt-5">
        <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#E4DAD0]">
          Category
        </span>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {TOPIC_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 ${
                  active
                    ? isRose
                      ? 'border-[#C92466] bg-[#C92466] text-[#FFF8FA] focus-visible:ring-[#C92466]'
                      : 'border-[#E3A93B] bg-[#E3A93B] text-[#110E0D] focus-visible:ring-[#E3A93B]'
                    : 'border-[#F7F1E8]/18 bg-[#110E0D]/45 text-[#E4DAD0] hover:border-[#F7F1E8]/40 hover:text-[#F7F1E8] focus-visible:ring-[#E3A93B]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Story / Topic textarea */}
      <div className="mt-5">
        <div className="flex items-center justify-between">
          <label
            htmlFor={`topic-content-${type}-${variant}`}
            className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E4DAD0]"
          >
            {type === 'browns_couch' ? 'Your Story' : 'Topic Idea'}
          </label>
          <span
            className={`text-xs font-semibold tabular-nums ${
              remaining <= 50 ? 'text-[#E3A93B]' : 'text-[#C7BCB0]'
            }`}
          >
            {content.length}/{MAX_LENGTH}
          </span>
        </div>
        <textarea
          id={`topic-content-${type}-${variant}`}
          rows={4}
          maxLength={MAX_LENGTH}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (successMessage) clearSuccess();
          }}
          placeholder={
            type === 'browns_couch'
              ? "Share what you're going through or the dilemma you'd love Morayo & the couch to unpack..."
              : 'What conversation should we have on an upcoming episode?'
          }
          className={`mt-2 w-full resize-none rounded-2xl border border-[#F7F1E8]/18 bg-[#0D0A09]/68 px-4 py-3 text-sm text-[#F7F1E8] placeholder:text-[#9E9389] transition focus:bg-[#0D0A09]/88 focus:outline-none focus:ring-2 ${focusClasses}`}
        />
      </div>

      {/* Anonymous toggle */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#F7F1E8]/14 bg-[#0D0A09]/45 px-4 py-3.5">
        <div>
          <p className="text-sm font-semibold text-[#F7F1E8]">Stay Anonymous</p>
          <p className="text-xs text-[#C7BCB0]">
            Keep your identity completely private
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isAnonymous}
          aria-label="Stay Anonymous"
          onClick={toggleAnonymous}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] ${
            isAnonymous
              ? isRose
                ? 'bg-[#C92466]'
                : 'bg-[#E3A93B]'
              : 'bg-[#F7F1E8]/22'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
              isAnonymous
                ? isRose
                  ? 'translate-x-6 bg-[#FFF8FA]'
                  : 'translate-x-6 bg-[#110E0D]'
                : 'translate-x-1 bg-[#F7F1E8]'
            }`}
          />
        </button>
      </div>

      {/* Optional Name & Location */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {!isAnonymous && (
          <div>
            <label
              htmlFor={`topic-name-${type}-${variant}`}
              className="block text-xs font-semibold text-[#E4DAD0]"
            >
              Your Name{' '}
              <span className="font-normal text-[#A89E94]">(optional)</span>
            </label>
            <input
              id={`topic-name-${type}-${variant}`}
              type="text"
              maxLength={60}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="e.g. Chidinma"
              className={`mt-1.5 w-full rounded-xl border border-[#F7F1E8]/18 bg-[#0D0A09]/68 px-3.5 py-2.5 text-sm text-[#F7F1E8] placeholder:text-[#9E9389] transition focus:bg-[#0D0A09]/88 focus:outline-none focus:ring-2 ${focusClasses}`}
            />
          </div>
        )}
        <div className={isAnonymous ? 'sm:col-span-2' : ''}>
          <label
            htmlFor={`topic-location-${type}-${variant}`}
            className="block text-xs font-semibold text-[#E4DAD0]"
          >
            Location{' '}
            <span className="font-normal text-[#A89E94]">(optional)</span>
          </label>
          <input
            id={`topic-location-${type}-${variant}`}
            type="text"
            maxLength={80}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Abuja or Houston, TX"
            className={`mt-1.5 w-full rounded-xl border border-[#F7F1E8]/18 bg-[#0D0A09]/68 px-3.5 py-2.5 text-sm text-[#F7F1E8] placeholder:text-[#9E9389] transition focus:bg-[#0D0A09]/88 focus:outline-none focus:ring-2 ${focusClasses}`}
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/35 bg-red-950/65 px-4 py-3 text-sm text-red-200"
        >
          <span className="leading-snug">{error}</span>
          {isRetryableError && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void submitEntry()}
              className="shrink-0 rounded-xl bg-[#E3A93B] px-3.5 py-1.5 text-xs font-bold text-[#110E0D] transition hover:bg-[#F0BC56] disabled:opacity-60"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* Accessible screen-reader announcement for in-button confirmation */}
      <span role="status" aria-live="polite" className="sr-only">
        {successMessage ?? ''}
      </span>

      {/* In-Button Submission Confirmation + Green Outward Pulse (Text-Only When Idle, Zero Arrows) */}
      <div className="relative mt-6">
        {isConfirmed && (
          <>
            <span
              key={`pulse-a-${pulseCount}`}
              aria-hidden="true"
              className="animate-submit-pulse-ring pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#22C55E]"
            />
            <span
              key={`pulse-b-${pulseCount}`}
              aria-hidden="true"
              className="animate-submit-pulse-ring-delayed pointer-events-none absolute inset-0 rounded-2xl border border-[#4ADE80]/80"
            />
          </>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={`relative flex min-h-[50px] w-full items-center justify-center rounded-2xl px-5 py-3.5 text-center text-sm font-bold leading-snug tracking-wide transition-colors duration-300 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F1E8] disabled:opacity-60 ${
            isConfirmed
              ? 'animate-submit-confirm-pop bg-[#16A34A] text-white'
              : isRose
                ? 'bg-[#C92466] text-[#FFF8FA] hover:bg-[#DF377A]'
                : 'bg-[#E3A93B] text-[#110E0D] hover:bg-[#F0BC56]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-flex shrink-0 overflow-hidden transition-[width,margin] duration-300 ease-out ${
              isConfirmed ? 'mr-2 w-4' : 'mr-0 w-0'
            }`}
          >
            <CrossFadeIcon
              activeKey={isConfirmed ? 'success' : 'idle'}
              items={[
                { key: 'idle', icon: null },
                {
                  key: 'success',
                  icon: (
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  ),
                },
              ]}
              className="h-4 w-4 shrink-0"
            />
          </span>
          <span>
            {submitting
              ? 'Submitting…'
              : successMessage ?? defaultButtonLabel}
          </span>
        </button>
      </div>
    </form>
  );
}