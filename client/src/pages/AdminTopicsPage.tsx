import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { TopicCategoryCard } from '../components/TopicCategoryCard';
import { useTopicInsights } from '../hooks/useTopicInsights';
import { clearAdminToken, getAdminToken } from '../lib/authStorage';

type ExpandedCategoriesMap = Record<string, boolean>;

export function AdminTopicsPage() {
  const navigate = useNavigate();
  const token = getAdminToken() ?? '';
  const [expandedMap, setExpandedMap] = useState<ExpandedCategoriesMap>({});

  const handleLogout = useCallback(() => {
    clearAdminToken();
    navigate('/admin/login', { replace: true });
  }, [navigate]);

  const { categories, totalCount, loading, error, isStreamLive, reload } =
    useTopicInsights(token, handleLogout);

  const allExpanded =
    categories.length > 0 &&
    categories.every((group) => Boolean(expandedMap[group.category]));

  const toggleCategory = (category: string) => {
    setExpandedMap((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedMap({});
      return;
    }
    const next: ExpandedCategoriesMap = {};
    for (const group of categories) {
      next[group.category] = true;
    }
    setExpandedMap(next);
  };

  return (
    <div className="min-h-dvh bg-stone-100 pb-12">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-stone-900">
                Joy Tribe — Topic Insights
              </h1>
              <p className="text-xs text-stone-500">
                Viewer topic requests &amp; Brown&apos;s Couch stories by category
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                isStreamLive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isStreamLive ? 'animate-pulse bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {isStreamLive ? 'SSE Connected' : 'Reconnecting'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/admin/live"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700 transition hover:bg-stone-50"
            >
              ← Live Desk
            </Link>
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
            >
              Viewer View ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void reload()}
              className="shrink-0 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
            >
              Retry
            </button>
          </div>
        )}

        {/* Summary Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-4 shadow-xs">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Total Active Submissions
            </p>
            <p className="mt-0.5 text-2xl font-extrabold tabular-nums text-stone-900">
              {totalCount.toLocaleString()}{' '}
              <span className="text-sm font-medium text-stone-500">
                across {categories.length || 5} categories (rejected excluded)
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={toggleAll}
              className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
            >
              {allExpanded ? 'Collapse All' : 'Expand All'}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void reload()}
              className="rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-stone-800 disabled:opacity-50"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Category Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
            <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
            <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
            <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            {categories.map((group) => (
              <TopicCategoryCard
                key={group.category}
                group={group}
                isExpanded={Boolean(expandedMap[group.category])}
                onToggle={() => toggleCategory(group.category)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}