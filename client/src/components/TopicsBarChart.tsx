import { useState } from 'react';
import type { AsyncSubmissionType } from '../types/joyTribe';

interface TopicsBarChartProps {
  brownsCouchCount: number;
  topicRequestCount: number;
  onSelectType: (type: AsyncSubmissionType) => void;
}

interface BarItem {
  type: AsyncSubmissionType;
  label: string;
  shortLabel: string;
  count: number;
  fill: string;
  hoverFill: string;
  textColor: string;
  borderHighlight: string;
}

export function TopicsBarChart({
  brownsCouchCount,
  topicRequestCount,
  onSelectType,
}: TopicsBarChartProps) {
  const [hovered, setHovered] = useState<AsyncSubmissionType | null>(null);

  const maxCount = Math.max(brownsCouchCount, topicRequestCount, 1);
  const total = brownsCouchCount + topicRequestCount;

  const bars: BarItem[] = [
    {
      type: 'browns_couch',
      label: "Brown's Couch",
      shortLabel: 'Personal stories',
      count: brownsCouchCount,
      fill: '#E3A93B',
      hoverFill: '#F0BC56',
      textColor: 'text-[#E3A93B]',
      borderHighlight: 'border-[#E3A93B]/60 bg-[#E3A93B]/10',
    },
    {
      type: 'topic_idea',
      label: 'Show Topic Requests',
      shortLabel: 'Episode ideas',
      count: topicRequestCount,
      fill: '#C92466',
      hoverFill: '#DF377A',
      textColor: 'text-[#F07AA7]',
      borderHighlight: 'border-[#C92466]/65 bg-[#C92466]/14',
    },
  ];

  // SVG plot area dimensions
  const chartHeight = 148;
  const maxBarHeight = 112;

  return (
    <section className="studio-glass-strong flex flex-col justify-between rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E3A93B]">
            Stories &amp; Pitches
          </p>
          <h2
            style={{ fontFamily: 'var(--font-display)' }}
            className="mt-1 text-xl font-bold text-[#F7F1E8] sm:text-2xl"
          >
            Brown&apos;s Couch &amp; Topic Requests
          </h2>
          <p className="mt-1 text-xs text-[#C7BCB0]">
            Click either bar to browse submissions by category
          </p>
        </div>

        <span className="shrink-0 rounded-full border border-[#F7F1E8]/14 bg-[#F7F1E8]/[0.04] px-3 py-1.5 text-xs font-bold tabular-nums text-[#C7BCB0]">
          {total.toLocaleString()} total
        </span>
      </div>

      {/* Interactive Vertical Bar Chart */}
      <div className="mt-6">
        <div
          role="group"
          aria-label="Submissions count by Brown's Couch and Show Topic Requests"
          className="relative grid grid-cols-2 gap-6 rounded-2xl border border-[#F7F1E8]/10 bg-[#0D0A09]/55 px-6 pt-5 pb-4"
        >
          {/* Subtle horizontal reference lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-9 border-t border-dashed border-[#F7F1E8]/8"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-[96px] border-t border-dashed border-[#F7F1E8]/8"
          />

          {bars.map((bar) => {
            const isHovered = hovered === bar.type;
            const computedHeight =
              bar.count === 0
                ? 10
                : Math.max(22, Math.round((bar.count / maxCount) * maxBarHeight));
            const y = chartHeight - computedHeight;

            return (
              <button
                key={bar.type}
                id={`dashboard-bar-${bar.type}`}
                type="button"
                onMouseEnter={() => setHovered(bar.type)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelectType(bar.type)}
                className="group relative flex flex-col items-center rounded-2xl px-2 py-1 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B]"
              >
                {/* SVG Bar Graphic */}
                <svg
                  width="112"
                  height={chartHeight}
                  viewBox={`0 0 112 ${chartHeight}`}
                  className="w-full max-w-[118px] overflow-visible"
                  aria-hidden="true"
                >
                  {/* Value label directly above bar */}
                  <text
                    x="56"
                    y={Math.max(16, y - 10)}
                    textAnchor="middle"
                    fill="#F7F1E8"
                    fontSize="18"
                    fontWeight="800"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {bar.count}
                  </text>

                  {/* Rounded top vertical bar */}
                  <rect
                    x="22"
                    y={y}
                    width="68"
                    height={computedHeight}
                    rx="12"
                    fill={isHovered ? bar.hoverFill : bar.fill}
                    opacity={bar.count === 0 ? 0.35 : 1}
                    className="transition-all duration-300"
                    style={{
                      filter: isHovered
                        ? `drop-shadow(0 8px 18px ${bar.fill}55)`
                        : 'none',
                    }}
                  />
                </svg>

                {/* Baseline divider */}
                <div className="h-px w-full bg-[#F7F1E8]/15" />

                {/* Clickable Bar Label */}
                <div
                  className={`mt-3 w-full rounded-xl border px-3 py-2 transition ${
                    isHovered
                      ? bar.borderHighlight
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  <p className="text-xs font-bold text-[#F7F1E8] sm:text-sm">
                    {bar.label}
                  </p>
                  <p
                    className={`mt-0.5 text-[11px] font-semibold ${bar.textColor}`}
                  >
                    {bar.shortLabel} →
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
