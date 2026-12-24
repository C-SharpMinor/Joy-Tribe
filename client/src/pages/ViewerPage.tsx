import { useState } from 'react';
import { LivePollTab } from '../components/LivePollTab';
import { LiveShowTab } from '../components/LiveShowTab';
import { TopicsTab } from '../components/TopicsTab';
import { useLivePoll } from '../hooks/useLivePoll';

type ViewerTab = 'poll' | 'live' | 'topics';

const TABS: Array<{ id: ViewerTab; label: string }> = [
  { id: 'poll', label: 'Live Polls' },
  { id: 'live', label: 'Live Show' },
  { id: 'topics', label: "Brown's Couch" },
];

export function ViewerPage() {
  const [activeTab, setActiveTab] = useState<ViewerTab>('poll');
  const { polls, loading, error, isLiveConnected, applyPollUpdate, reload } =
    useLivePoll();

  return (
    <div className="min-h-dvh bg-stone-50 pb-12">
      {/* Header */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-stone-900">
              Joy Tribe
            </h1>
            <p className="text-xs font-medium text-stone-500">
              The Morayo Show &amp; Brown&apos;s Couch
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isLiveConnected
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-stone-100 text-stone-500'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isLiveConnected ? 'bg-emerald-500' : 'bg-stone-400'
              }`}
            />
            {isLiveConnected ? 'Live' : 'Connecting'}
          </span>
        </div>

        {/* 3-Tab Navigation */}
        <nav
          aria-label="Viewer sections"
          className="mx-auto grid max-w-md grid-cols-3 gap-1 px-4 pb-3"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const showPollCount = tab.id === 'poll' && polls.length > 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition ${
                  isActive
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                <span>{tab.label}</span>
                {showPollCount && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none tabular-nums ${
                      isActive
                        ? 'bg-amber-400 text-stone-950'
                        : 'bg-amber-600 text-white'
                    }`}
                  >
                    {polls.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-md px-4 pt-5">
        {activeTab === 'poll' && (
          <LivePollTab
            polls={polls}
            loading={loading}
            error={error}
            onPollUpdated={applyPollUpdate}
            onRetry={reload}
          />
        )}
        {activeTab === 'live' && <LiveShowTab />}
        {activeTab === 'topics' && <TopicsTab />}
      </main>
    </div>
  );
}