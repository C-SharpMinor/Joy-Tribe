import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createSubmission } from '../lib/api';
import type { LiveSubmissionType } from '../types/joyTribe';
import { CrossFadeIcon } from './CrossFadeIcon';

const MAX_LENGTH = 280;
const SUCCESS_RESET_MS = 2800;

const LIVE_TYPE_OPTIONS: Array<{
  value: LiveSubmissionType;
  label: string;
  placeholder: string;
}> = [
  {
    value: 'live_question',
    label: 'Guest Question',
    placeholder: 'Ask our studio guest a question...',
  },
  {
    value: 'shoutout',
    label: 'Shoutout / Birthday',
    placeholder: 'Send a birthday wish or shoutout on air...',
  },
  {
    value: 'hot_take',
    label: 'Hot Take',
    placeholder: 'Drop your bold take on today’s discussion...',
  },
];

export function LiveShowTab() {
  const [type, setType] = useState<LiveSubmissionType>('live_question');
  const [content, setContent] = useState('');
  const [senderName, setSenderName] = useState('');
  const [location, setLocation] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  const selectedOption =
    LIVE_TYPE_OPTIONS.find((opt) => opt.value === type) ?? LIVE_TYPE_OPTIONS[0];
  const remaining = MAX_LENGTH - content.length;
  const isConfirmed = Boolean(successMessage);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    clearSuccess();

    const trimmed = content.trim();
    if (!trimmed) {
      setError('Please enter your message before sending.');
      return;
    }

    setSubmitting(true);
    try {
      await createSubmission({
        type,
        content: trimmed,
        senderName: isAnonymous ? undefined : senderName.trim() || undefined,
        location: location.trim() || undefined,
        isAnonymous,
      });

      setContent('');
      setPulseCount((c) => c + 1);
      setSuccessMessage('Sent to the studio! Watch out for it on air.');

      resetTimerRef.current = window.setTimeout(() => {
        resetTimerRef.current = null;
        setSuccessMessage(null);
      }, SUCCESS_RESET_MS);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to send your message.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="studio-glass-strong rounded-3xl p-6 shadow-[0_28px_72px_rgba(0,0,0,0.58)] sm:p-8"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E04E36]">
        On-Air Studio Desk
      </p>
      <h1
        style={{ fontFamily: 'var(--font-display)' }}
        className="mt-1.5 text-2xl font-bold tracking-[-0.015em] text-[#F7F1E8] sm:text-3xl"
      >
        Join the Live Show
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-[#C7BCB0] sm:text-sm">
        Your message goes straight to the producer desk for live review on air.
      </p>

      {/* Type selector — pure color, zero button glows */}
      <div className="mt-5">
        <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7BCB0]">
          Message Type
        </span>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {LIVE_TYPE_OPTIONS.map((option) => {
            const active = type === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setType(option.value);
                  clearSuccess();
                }}
                className={`min-h-[44px] rounded-xl border px-2 py-2.5 text-center text-xs font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E04E36] ${
                  active
                    ? 'border-[#D6422A] bg-[#D6422A] text-[#FFFBF7]'
                    : 'border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] text-[#C7BCB0] hover:border-[#E04E36]/55 hover:text-[#F7F1E8]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Message */}
      <div className="mt-5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="live-content"
            className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7BCB0]"
          >
            Your Message
          </label>
          <span
            className={`text-xs font-semibold tabular-nums ${
              remaining <= 30 ? 'text-[#E3A93B]' : 'text-[#8F847A]'
            }`}
          >
            {content.length}/{MAX_LENGTH}
          </span>
        </div>
        <textarea
          id="live-content"
          rows={4}
          maxLength={MAX_LENGTH}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (successMessage) clearSuccess();
          }}
          placeholder={selectedOption.placeholder}
          className="mt-2 w-full resize-none rounded-2xl border border-[#F7F1E8]/15 bg-[#0D0A09]/75 px-4 py-3 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:border-[#E04E36] focus:bg-[#0D0A09]/95 focus:outline-none focus:ring-2 focus:ring-[#E04E36]/25"
        />
      </div>

      {/* Anonymous toggle */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#F7F1E8]/12 bg-[#F7F1E8]/[0.04] px-4 py-3.5">
        <div>
          <p className="text-sm font-semibold text-[#F7F1E8]">Stay Anonymous</p>
          <p className="text-xs text-[#C7BCB0]">
            Hide your name if read aloud on the show
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isAnonymous}
          aria-label="Stay Anonymous"
          onClick={() => setIsAnonymous((prev) => !prev)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E04E36] ${
            isAnonymous ? 'bg-[#D6422A]' : 'bg-[#F7F1E8]/20'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-[#F7F1E8] transition-transform ${
              isAnonymous ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Optional Name & Location */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {!isAnonymous && (
          <div>
            <label
              htmlFor="live-name"
              className="block text-xs font-semibold text-[#C7BCB0]"
            >
              Your Name{' '}
              <span className="font-normal text-[#8F847A]">(optional)</span>
            </label>
            <input
              id="live-name"
              type="text"
              maxLength={60}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="e.g. Tunde"
              className="mt-1.5 w-full rounded-xl border border-[#F7F1E8]/15 bg-[#0D0A09]/75 px-3.5 py-2.5 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:border-[#E04E36] focus:bg-[#0D0A09]/95 focus:outline-none focus:ring-2 focus:ring-[#E04E36]/25"
            />
          </div>
        )}
        <div className={isAnonymous ? 'sm:col-span-2' : ''}>
          <label
            htmlFor="live-location"
            className="block text-xs font-semibold text-[#C7BCB0]"
          >
            Location{' '}
            <span className="font-normal text-[#8F847A]">(optional)</span>
          </label>
          <input
            id="live-location"
            type="text"
            maxLength={80}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Lagos or London, UK"
            className="mt-1.5 w-full rounded-xl border border-[#F7F1E8]/15 bg-[#0D0A09]/75 px-3.5 py-2.5 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:border-[#E04E36] focus:bg-[#0D0A09]/95 focus:outline-none focus:ring-2 focus:ring-[#E04E36]/25"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-red-400/35 bg-red-950/60 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {/* Accessible screen-reader announcement for in-button confirmation */}
      <span role="status" aria-live="polite" className="sr-only">
        {successMessage ?? ''}
      </span>

      {/* In-Button Confirmation + Green Outward Pulse (Zero Static Glow) */}
      <div className="relative mt-6">
        {isConfirmed && (
          <>
            <span
              key={`live-pulse-a-${pulseCount}`}
              aria-hidden="true"
              className="animate-submit-pulse-ring pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#22C55E]"
            />
            <span
              key={`live-pulse-b-${pulseCount}`}
              aria-hidden="true"
              className="animate-submit-pulse-ring-delayed pointer-events-none absolute inset-0 rounded-2xl border border-[#4ADE80]/80"
            />
          </>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={`relative flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-center text-sm font-bold leading-snug tracking-wide transition-colors duration-300 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] disabled:opacity-60 ${
            isConfirmed
              ? 'animate-submit-confirm-pop bg-[#16A34A] text-white'
              : 'bg-[#D6422A] text-[#FFFBF7] hover:bg-[#E55138]'
          }`}
        >
          <CrossFadeIcon
            activeKey={isConfirmed ? 'success' : 'idle'}
            items={[
              {
                key: 'idle',
                icon: (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>
                ),
              },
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
          <span>
            {submitting
              ? 'Sending to Studio…'
              : successMessage ?? 'Send to Studio'}
          </span>
        </button>
      </div>
    </form>
  );
}