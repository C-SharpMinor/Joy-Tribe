import { useState, type FormEvent } from 'react';
import { createSubmission } from '../lib/api';
import type { LiveSubmissionType } from '../types/joyTribe';

const MAX_LENGTH = 280;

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

  const selectedOption =
    LIVE_TYPE_OPTIONS.find((opt) => opt.value === type) ?? LIVE_TYPE_OPTIONS[0];
  const remaining = MAX_LENGTH - content.length;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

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
      setSuccessMessage('Sent to the studio! Watch out for it on air.');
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
      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
    >
      <h2 className="text-lg font-bold text-stone-900">Join the Live Show</h2>
      <p className="mt-1 text-xs text-stone-500">
        Your message goes straight to the producer desk for review.
      </p>

      {/* Type selector */}
      <div className="mt-4">
        <span className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
          Message Type
        </span>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {LIVE_TYPE_OPTIONS.map((option) => {
            const active = type === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setType(option.value);
                  setSuccessMessage(null);
                }}
                className={`rounded-xl border px-2.5 py-2.5 text-center text-xs font-semibold transition ${
                  active
                    ? 'border-amber-600 bg-amber-600 text-white shadow-xs'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-400'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Message */}
      <div className="mt-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="live-content"
            className="text-xs font-semibold uppercase tracking-wide text-stone-600"
          >
            Your Message
          </label>
          <span
            className={`text-xs font-medium tabular-nums ${
              remaining <= 30 ? 'text-amber-700' : 'text-stone-400'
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
            if (successMessage) setSuccessMessage(null);
          }}
          placeholder={selectedOption.placeholder}
          className="mt-1.5 w-full resize-none rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
        />
      </div>

      {/* Anonymous toggle */}
      <div className="mt-4 flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-3">
        <div>
          <p className="text-sm font-semibold text-stone-800">Stay Anonymous</p>
          <p className="text-xs text-stone-500">
            Hide your name if read aloud on the show
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isAnonymous}
          onClick={() => setIsAnonymous((prev) => !prev)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
            isAnonymous ? 'bg-amber-600' : 'bg-stone-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition ${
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
              className="block text-xs font-semibold text-stone-600"
            >
              Your Name <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <input
              id="live-name"
              type="text"
              maxLength={60}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="e.g. Tunde"
              className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        )}
        <div className={isAnonymous ? 'sm:col-span-2' : ''}>
          <label
            htmlFor="live-location"
            className="block text-xs font-semibold text-stone-600"
          >
            Location <span className="font-normal text-stone-400">(optional)</span>
          </label>
          <input
            id="live-location"
            type="text"
            maxLength={80}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Lagos or London, UK"
            className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800"
        >
          {successMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 w-full rounded-xl bg-amber-600 px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-amber-700 active:scale-[0.99] disabled:opacity-60"
      >
        {submitting ? 'Sending...' : 'Send to Studio'}
      </button>
    </form>
  );
}