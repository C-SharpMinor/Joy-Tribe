import { useState, type FormEvent } from 'react';
import { createSubmission } from '../lib/api';
import {
  TOPIC_CATEGORIES,
  type AsyncSubmissionType,
  type TopicCategory,
} from '../types/joyTribe';

const MAX_LENGTH = 500;

export function TopicsTab() {
  const [type, setType] = useState<AsyncSubmissionType>('browns_couch');
  const [category, setCategory] = useState<TopicCategory>('Marriage');
  const [content, setContent] = useState('');
  const [senderName, setSenderName] = useState('');
  const [location, setLocation] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const remaining = MAX_LENGTH - content.length;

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

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
    >
      <h2 className="text-lg font-bold text-stone-900">
        Topics &amp; Brown&apos;s Couch
      </h2>
      <p className="mt-1 text-xs text-stone-500">
        Suggest an upcoming show topic or share a personal story for Brown&apos;s
        Couch.
      </p>

      {/* Type toggle */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={type === 'browns_couch'}
          onClick={() => {
            setType('browns_couch');
            setSuccessMessage(null);
          }}
          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
            type === 'browns_couch'
              ? 'border-amber-600 bg-amber-600 text-white shadow-xs'
              : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-400'
          }`}
        >
          Brown&apos;s Couch Story
        </button>
        <button
          type="button"
          aria-pressed={type === 'topic_idea'}
          onClick={() => {
            setType('topic_idea');
            setSuccessMessage(null);
          }}
          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
            type === 'topic_idea'
              ? 'border-amber-600 bg-amber-600 text-white shadow-xs'
              : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-400'
          }`}
        >
          Show Topic Request
        </button>
      </div>

      {/* Category pills */}
      <div className="mt-4">
        <span className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
          Category
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {TOPIC_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-stone-900 bg-stone-900 text-white'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-400'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Story / Topic textarea */}
      <div className="mt-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="topic-content"
            className="text-xs font-semibold uppercase tracking-wide text-stone-600"
          >
            {type === 'browns_couch' ? 'Your Story' : 'Topic Idea'}
          </label>
          <span
            className={`text-xs font-medium tabular-nums ${
              remaining <= 50 ? 'text-amber-700' : 'text-stone-400'
            }`}
          >
            {content.length}/{MAX_LENGTH}
          </span>
        </div>
        <textarea
          id="topic-content"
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
          className="mt-1.5 w-full resize-none rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
        />
      </div>

      {/* Anonymous toggle (defaults ON for personal Brown's Couch stories) */}
      <div className="mt-4 flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-3">
        <div>
          <p className="text-sm font-semibold text-stone-800">Stay Anonymous</p>
          <p className="text-xs text-stone-500">
            Keep your identity completely private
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
              htmlFor="topic-name"
              className="block text-xs font-semibold text-stone-600"
            >
              Your Name <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <input
              id="topic-name"
              type="text"
              maxLength={60}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="e.g. Chidinma"
              className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        )}
        <div className={isAnonymous ? 'sm:col-span-2' : ''}>
          <label
            htmlFor="topic-location"
            className="block text-xs font-semibold text-stone-600"
          >
            Location <span className="font-normal text-stone-400">(optional)</span>
          </label>
          <input
            id="topic-location"
            type="text"
            maxLength={80}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Abuja or Houston, TX"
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
        {submitting ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}