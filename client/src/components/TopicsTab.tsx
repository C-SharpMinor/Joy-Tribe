import { useState, type FormEvent } from 'react';
import { createSubmission } from '../lib/api';
import {
  TOPIC_CATEGORIES,
  type AsyncSubmissionType,
  type TopicCategory,
} from '../types/joyTribe';

const MAX_LENGTH = 500;

interface TopicsTabProps {
  /** When provided (e.g., from BrownsCouchPage accordion), controls the active submission type and hides the redundant internal toggle. */
  selectedType?: AsyncSubmissionType;
  /** Visual accent harmonized with the active accordion backdrop photo. */
  accent?: 'gold' | 'rose';
}

export function TopicsTab({
  selectedType,
  accent = 'gold',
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
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isAnonymous = anonymousByType[type];
  const remaining = MAX_LENGTH - content.length;
  const isRose = accent === 'rose';

  const toggleAnonymous = () => {
    setAnonymousByType((prev) => ({
      ...prev,
      [type]: !prev[type],
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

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
      setSuccessMessage(
        type === 'browns_couch'
          ? "Thank you for sharing—your Brown's Couch story has been received."
          : 'Topic request received! Our producers review every suggestion.'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to submit. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const focusClasses = isRose
    ? 'focus:border-[#C92466] focus:ring-[#C92466]/25'
    : 'focus:border-[#E3A93B] focus:ring-[#E3A93B]/25';

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="studio-glass-strong rounded-3xl p-5 shadow-[0_28px_72px_rgba(0,0,0,0.6)] sm:p-7"
    >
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
      <p className="mt-1.5 text-xs leading-relaxed text-[#C7BCB0] sm:text-sm">
        {type === 'browns_couch'
          ? "Share a personal dilemma or life story for Morayo & Brown's Couch to unpack with empathy."
          : 'Pitch the bold conversation, guest angle, or societal issue you want on The Morayo Show.'}
      </p>

      {/* Fallback type toggle (only rendered if used outside the accordion) */}
      {!isControlled && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={type === 'browns_couch'}
            onClick={() => {
              setInternalType('browns_couch');
              setSuccessMessage(null);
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
              setSuccessMessage(null);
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
        <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7BCB0]">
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
                className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 ${
                  active
                    ? isRose
                      ? 'border-[#C92466] bg-[#C92466] text-[#FFF8FA] focus-visible:ring-[#C92466]'
                      : 'border-[#E3A93B] bg-[#E3A93B] text-[#110E0D] focus-visible:ring-[#E3A93B]'
                    : 'border-[#F7F1E8]/15 bg-[#F7F1E8]/[0.04] text-[#C7BCB0] hover:border-[#F7F1E8]/35 hover:text-[#F7F1E8] focus-visible:ring-[#E3A93B]'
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
            htmlFor={`topic-content-${type}`}
            className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7BCB0]"
          >
            {type === 'browns_couch' ? 'Your Story' : 'Topic Idea'}
          </label>
          <span
            className={`text-xs font-semibold tabular-nums ${
              remaining <= 50 ? 'text-[#E3A93B]' : 'text-[#8F847A]'
            }`}
          >
            {content.length}/{MAX_LENGTH}
          </span>
        </div>
        <textarea
          id={`topic-content-${type}`}
          rows={5}
          maxLength={MAX_LENGTH}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (successMessage) setSuccessMessage(null);
          }}
          placeholder={
            type === 'browns_couch'
              ? "Share what you're going through or the dilemma you'd love Morayo & the couch to unpack..."
              : 'What conversation should we have on an upcoming episode?'
          }
          className={`mt-2 w-full resize-none rounded-2xl border border-[#F7F1E8]/15 bg-[#0D0A09]/75 px-4 py-3 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:bg-[#0D0A09]/95 focus:outline-none focus:ring-2 ${focusClasses}`}
        />
      </div>

      {/* Anonymous toggle */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#F7F1E8]/12 bg-[#F7F1E8]/[0.04] px-4 py-3.5">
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
              : 'bg-[#F7F1E8]/20'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full shadow-xs transition-transform ${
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
              htmlFor={`topic-name-${type}`}
              className="block text-xs font-semibold text-[#C7BCB0]"
            >
              Your Name{' '}
              <span className="font-normal text-[#8F847A]">(optional)</span>
            </label>
            <input
              id={`topic-name-${type}`}
              type="text"
              maxLength={60}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="e.g. Chidinma"
              className={`mt-1.5 w-full rounded-xl border border-[#F7F1E8]/15 bg-[#0D0A09]/75 px-3.5 py-2.5 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:bg-[#0D0A09]/95 focus:outline-none focus:ring-2 ${focusClasses}`}
            />
          </div>
        )}
        <div className={isAnonymous ? 'sm:col-span-2' : ''}>
          <label
            htmlFor={`topic-location-${type}`}
            className="block text-xs font-semibold text-[#C7BCB0]"
          >
            Location{' '}
            <span className="font-normal text-[#8F847A]">(optional)</span>
          </label>
          <input
            id={`topic-location-${type}`}
            type="text"
            maxLength={80}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Abuja or Houston, TX"
            className={`mt-1.5 w-full rounded-xl border border-[#F7F1E8]/15 bg-[#0D0A09]/75 px-3.5 py-2.5 text-sm text-[#F7F1E8] placeholder:text-[#8F847A] transition focus:bg-[#0D0A09]/95 focus:outline-none focus:ring-2 ${focusClasses}`}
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

      {successMessage && (
        <div
          role="status"
          className="mt-4 rounded-2xl border border-emerald-400/35 bg-emerald-950/60 px-4 py-3 text-sm font-medium text-emerald-200"
        >
          {successMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className={`mt-6 min-h-[48px] w-full rounded-2xl px-5 py-3.5 text-sm font-bold tracking-wide transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F1E8] disabled:opacity-60 ${
          isRose
            ? 'bg-[#C92466] text-[#FFF8FA] shadow-[0_12px_30px_rgba(201,36,102,0.38)] hover:bg-[#DF377A]'
            : 'bg-[#E3A93B] text-[#110E0D] shadow-[0_12px_30px_rgba(227,169,59,0.28)] hover:bg-[#F0BC56]'
        }`}
      >
        {submitting
          ? 'Submitting…'
          : type === 'browns_couch'
            ? "Send Brown's Couch Story"
            : 'Submit Topic Request'}
      </button>
    </form>
  );
}