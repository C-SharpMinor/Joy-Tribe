import { useState } from 'react';

type PollFilterTab = 'live' | 'closed';

interface PollsDonutChartProps {
  liveCount: number;
  notLiveCount: number;
  onSelectTab: (tab: PollFilterTab) => void;
}

const SIZE = 196;
const CENTER = SIZE / 2;
const RADIUS = 74;
const STROKE_WIDTH = 24;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function PollsDonutChart({
  liveCount,
  notLiveCount,
  onSelectTab,
}: PollsDonutChartProps) {
  const [hovered, setHovered] = useState<PollFilterTab | null>(null);

  const total = liveCount + notLiveCount;
  const liveRatio = total > 0 ? liveCount / total : 0;
  const notLiveRatio = total > 0 ? notLiveCount / total : 0;

  // Small visual gap between segments when both slices exist.
  const gap = liveCount > 0 && notLiveCount > 0 ? 4 : 0;
  const liveArc = Math.max(0, liveRatio * CIRCUMFERENCE - gap);
  const notLiveArc = Math.max(0, notLiveRatio * CIRCUMFERENCE - gap);
  const notLiveOffset = -(liveRatio * CIRCUMFERENCE);

  const centerNumber =
    hovered === 'live'
      ? liveCount
      : hovered === 'closed'
        ? notLiveCount
        : total;
  const centerLabel =
    hovered === 'live'
      ? 'Live'
      : hovered === 'closed'
        ? 'Not Live'
        : total === 1
          ? 'Total Poll'
          : 'Total Polls';

  const defaultTab: PollFilterTab = liveCount > 0 ? 'live' : 'closed';

  return (
    <section className="studio-glass-strong flex flex-col justify-between rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400">
            Polls Overview
          </p>
          <h2
            style={{ fontFamily: 'var(--font-display)' }}
            className="mt-1 text-xl font-bold text-[#F7F1E8] sm:text-2xl"
          >
            Live vs. Not Live Polls
          </h2>
          <p className="mt-1 text-xs text-[#C7BCB0]">
            Click the chart or a status below to manage polls
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab(defaultTab)}
          className="shrink-0 rounded-full border border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] px-3 py-1.5 text-xs font-bold text-[#E3A93B] transition hover:border-[#E3A93B]/60 hover:bg-[#E3A93B]/10"
        >
          Manage →
        </button>
      </div>

      {/* Interactive Donut + Clickable Legend */}
      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-around">
        <div
          className="relative flex shrink-0 items-center justify-center"
          style={{ width: SIZE, height: SIZE }}
        >
          <svg
            width={SIZE}
            height={SIZE}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            role="img"
            aria-label={`Polls breakdown: ${liveCount} Live, ${notLiveCount} Not Live`}
            className="-rotate-90 overflow-visible"
          >
            {/* Base studio ring track */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              fill="none"
              stroke="rgba(247, 241, 232, 0.08)"
              strokeWidth={STROKE_WIDTH}
              className="cursor-pointer"
              onClick={() => onSelectTab(defaultTab)}
            />

            {/* Not Live slice */}
            {notLiveCount > 0 && (
              <circle
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                fill="none"
                stroke={hovered === 'closed' ? '#9C8E82' : '#655A52'}
                strokeWidth={hovered === 'closed' ? STROKE_WIDTH + 3 : STROKE_WIDTH}
                strokeDasharray={`${notLiveArc} ${CIRCUMFERENCE}`}
                strokeDashoffset={notLiveOffset}
                strokeLinecap="butt"
                className="cursor-pointer transition-all duration-300"
                onMouseEnter={() => setHovered('closed')}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelectTab('closed')}
              />
            )}

            {/* Live slice */}
            {liveCount > 0 && (
              <circle
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                fill="none"
                stroke={hovered === 'live' ? '#34D399' : '#22C55E'}
                strokeWidth={hovered === 'live' ? STROKE_WIDTH + 3 : STROKE_WIDTH}
                strokeDasharray={`${liveArc} ${CIRCUMFERENCE}`}
                strokeDashoffset={0}
                strokeLinecap="butt"
                className="cursor-pointer transition-all duration-300"
                style={{
                  filter:
                    hovered === 'live'
                      ? 'drop-shadow(0 0 10px rgba(34, 197, 94, 0.5))'
                      : 'drop-shadow(0 0 6px rgba(34, 197, 94, 0.25))',
                }}
                onMouseEnter={() => setHovered('live')}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelectTab('live')}
              />
            )}
          </svg>

          {/* Interactive Center Readout */}
          <button
            type="button"
            onClick={() => onSelectTab(hovered ?? defaultTab)}
            aria-label="Open polls manager"
            className="absolute flex h-28 w-28 flex-col items-center justify-center rounded-full text-center transition hover:bg-[#F7F1E8]/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B]"
          >
            <span className="text-3xl font-extrabold tabular-nums text-[#F7F1E8]">
              {centerNumber}
            </span>
            <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C7BCB0]">
              {centerLabel}
            </span>
          </button>
        </div>

        {/* Clickable Breakdown Cards */}
        <div className="w-full max-w-[240px] space-y-3">
          <button
            type="button"
            onMouseEnter={() => setHovered('live')}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSelectTab('live')}
            className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
              hovered === 'live'
                ? 'border-emerald-400/60 bg-emerald-950/45'
                : 'border-[#F7F1E8]/12 bg-[#F7F1E8]/[0.03] hover:border-emerald-400/50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.75)]" />
              <div>
                <p className="text-sm font-bold text-[#F7F1E8]">Live</p>
                <p className="text-[11px] text-[#C7BCB0]">Active on air</p>
              </div>
            </div>
            <span className="text-xl font-extrabold tabular-nums text-emerald-300">
              {liveCount}
            </span>
          </button>

          <button
            type="button"
            onMouseEnter={() => setHovered('closed')}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSelectTab('closed')}
            className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
              hovered === 'closed'
                ? 'border-[#E3A93B]/55 bg-[#F7F1E8]/[0.08]'
                : 'border-[#F7F1E8]/12 bg-[#F7F1E8]/[0.03] hover:border-[#F7F1E8]/30'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 rounded-full bg-[#7A6E65]" />
              <div>
                <p className="text-sm font-bold text-[#F7F1E8]">Not Live</p>
                <p className="text-[11px] text-[#C7BCB0]">Drafts &amp; closed</p>
              </div>
            </div>
            <span className="text-xl font-extrabold tabular-nums text-[#F7F1E8]">
              {notLiveCount}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
