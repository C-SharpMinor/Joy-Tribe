import { Link } from 'react-router';

type ViewerSection = 'home' | 'live-show' | 'browns-couch';

interface ViewerHeaderProps {
  activeSection: ViewerSection;
  /** 'hero-overlay' floats transparently over Hero; 'sticky-solid' anchors on sub-pages; 'fixed-solid' slides in over scrolled home without layout shift. */
  variant?: 'hero-overlay' | 'sticky-solid' | 'fixed-solid';
  isLiveConnected?: boolean;
  activePollCount?: number;
  onOpenTour?: () => void;
  onNavigatePolls?: () => void;
}

export function ViewerHeader({
  activeSection,
  variant = 'sticky-solid',
  isLiveConnected,
  activePollCount = 0,
  onOpenTour,
  onNavigatePolls,
}: ViewerHeaderProps) {
  const isOverlay = variant === 'hero-overlay';
  const positionClass =
    variant === 'hero-overlay'
      ? 'absolute inset-x-0 top-0 bg-gradient-to-b from-[#110E0D]/80 via-[#110E0D]/35 to-transparent'
      : variant === 'fixed-solid'
        ? 'hidden md:block fixed inset-x-0 top-0 border-b border-[#F7F1E8]/12 bg-[#110E0D]/90 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
        : 'hidden md:block sticky top-0 border-b border-[#F7F1E8]/12 bg-[#110E0D]/88 backdrop-blur-xl';

  return (
    <header className={`z-30 w-full transition-all duration-300 ${positionClass}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        {/* Brand Logo Mark */}
        <Link
          to="/"
          aria-label="Joy Tribe Home — The Morayo Show"
          className="group flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#110E0D]"
        >
          <img
            src="/images/tms-logo.png"
            alt="The Morayo Show"
            width={349}
            height={182}
            className={`w-auto object-contain brightness-0 invert transition-transform duration-300 group-hover:scale-[1.03] ${
              isOverlay ? 'h-9 sm:h-11' : 'h-7 sm:h-9'
            }`}
          />
          <span className="hidden border-l border-[#F7F1E8]/20 pl-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E3A93B] md:inline-block">
            Joy Tribe
          </span>
        </Link>

        {/* Compact Navigation Links (shown on sub-pages or sticky bar) */}
        {!isOverlay && (
          <nav
            aria-label="Viewer navigation"
            className="flex items-center gap-0.5 sm:gap-1.5"
          >
            {activeSection === 'home' && onNavigatePolls ? (
              <button
                type="button"
                onClick={onNavigatePolls}
                className="inline-flex items-center gap-1 rounded-full bg-[#E3A93B]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#E3A93B] transition hover:bg-[#E3A93B]/25 sm:gap-1.5 sm:px-3.5 sm:text-xs"
              >
                <span>Polls</span>
                {activePollCount > 0 && (
                  <span className="rounded-full bg-[#E3A93B] px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-[#110E0D] tabular-nums">
                    {activePollCount}
                  </span>
                )}
              </button>
            ) : (
              <Link
                to="/#live-polls"
                className="rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-[#C7BCB0] transition hover:bg-[#F7F1E8]/8 hover:text-[#F7F1E8] sm:px-3.5 sm:text-xs"
              >
                <span className="sm:hidden">Polls</span>
                <span className="hidden sm:inline">Live Polls</span>
              </Link>
            )}

            <Link
              to="/live-show"
              aria-current={activeSection === 'live-show' ? 'page' : undefined}
              className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition sm:px-3.5 sm:text-xs ${
                activeSection === 'live-show'
                  ? 'bg-[#E04E36]/20 text-[#F7F1E8] ring-1 ring-[#E04E36]/50'
                  : 'text-[#C7BCB0] hover:bg-[#F7F1E8]/8 hover:text-[#F7F1E8]'
              }`}
            >
              Live Show
            </Link>

            <Link
              to="/browns-couch"
              aria-current={
                activeSection === 'browns-couch' ? 'page' : undefined
              }
              className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition sm:px-3.5 sm:text-xs ${
                activeSection === 'browns-couch'
                  ? 'bg-[#E3A93B]/20 text-[#F7F1E8] ring-1 ring-[#E3A93B]/50'
                  : 'text-[#C7BCB0] hover:bg-[#F7F1E8]/8 hover:text-[#F7F1E8]'
              }`}
            >
              Brown&apos;s Couch
            </Link>
          </nav>
        )}

        {/* Right Utility Controls: Studio Status & Tour Replay */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {typeof isLiveConnected === 'boolean' && (
            <span
              title={isLiveConnected ? 'Connected to studio live' : 'Connecting to studio'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-semibold tracking-wide sm:px-2.5 ${
                isLiveConnected
                  ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-300'
                  : 'border-[#F7F1E8]/12 bg-[#1B1614]/80 text-[#C7BCB0]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isLiveConnected
                    ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]'
                    : 'bg-[#8F847A]'
                }`}
              />
              <span className={isOverlay ? 'inline' : 'hidden sm:inline'}>
                {isLiveConnected ? 'Studio Live' : 'Connecting'}
              </span>
            </span>
          )}

          {onOpenTour && (
            <button
              id="replay-guide-button"
              type="button"
              onClick={onOpenTour}
              aria-label="Open Joy Tribe quick guide"
              title="How Joy Tribe works"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F7F1E8]/18 bg-[#1B1614]/75 text-xs font-bold text-[#F7F1E8] backdrop-blur-md transition hover:border-[#E3A93B]/60 hover:text-[#E3A93B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] sm:h-9 sm:w-9 sm:text-sm"
            >
              ?
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
