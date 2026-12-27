import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { Link } from 'react-router';

interface HeroSectionProps {
  /** Triggers the staggered slide-out choreography once the opening splash completes. */
  revealed: boolean;
  activePollCount: number;
  onScrollToPolls: () => void;
  onHeroImageReady: () => void;
}

export function HeroSection({
  revealed,
  activePollCount,
  onScrollToPolls,
  onHeroImageReady,
}: HeroSectionProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const readyFiredRef = useRef(false);

  const signalImageReady = useCallback(() => {
    if (readyFiredRef.current) return;
    readyFiredRef.current = true;
    onHeroImageReady();
  }, [onHeroImageReady]);

  // Handle cached image loads where onLoad may already have fired before hydration.
  useEffect(() => {
    if (heroImgRef.current?.complete) {
      queueMicrotask(signalImageReady);
    }
  }, [signalImageReady]);

  // Subtle inverse pointer parallax on desktop (zero React re-renders; disabled under reduced motion).
  const handlePointerMove = useCallback((e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = stageRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    el.style.setProperty('--parallax-x', `${(nx * -14).toFixed(2)}px`);
    el.style.setProperty('--parallax-y', `${(ny * -8).toFixed(2)}px`);
    el.style.setProperty('--nav-parallax-x', `${(nx * 6).toFixed(2)}px`);
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--parallax-x', '0px');
    el.style.setProperty('--parallax-y', '0px');
    el.style.setProperty('--nav-parallax-x', '0px');
  }, []);

  return (
    <section
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Joy Tribe Hero Stage"
      className={`relative flex min-h-dvh w-full flex-col overflow-hidden bg-[#110E0D] text-[#F7F1E8] ${
        revealed ? 'animate-hero-reveal' : ''
      }`}
    >
      {/* Z-0: Ambient Warm Studio Lighting & Film Grain Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: [
            'radial-gradient(ellipse 56% 58% at 28% 58%, rgba(227, 169, 59, 0.22) 0%, rgba(227, 169, 59, 0.06) 45%, rgba(17, 14, 13, 0) 76%)',
            'radial-gradient(ellipse 46% 44% at 78% 26%, rgba(224, 78, 54, 0.12) 0%, rgba(17, 14, 13, 0) 68%)',
            'linear-gradient(180deg, #171210 0%, #110E0D 56%, #0D0A09 100%)',
          ].join(', '),
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-0 h-56 w-[460px] rounded-full opacity-45 blur-3xl md:left-16 md:w-[560px]"
        style={{
          background:
            'radial-gradient(circle, rgba(227, 169, 59, 0.24) 0%, rgba(17, 14, 13, 0) 70%)',
        }}
      />

      <div
        aria-hidden="true"
        className="studio-grain pointer-events-none absolute inset-0 z-0"
      />

      {/* Main Composition Stage (Single DOM Tree so Tour IDs Stay Unique)
          - Mobile (< sm): Intro copy top, centered Morayo + staggered nav depth stage above bottom dock
          - Desktop (sm+): Balanced 2-column split — scaled Morayo portrait left, left-aligned copy + 3 compact stacked cards right */}
      <div className="relative mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 grid-rows-[auto_1fr] px-4 pt-20 pb-24 sm:grid-cols-12 sm:grid-rows-[1fr_auto_auto_1fr] sm:items-center sm:gap-x-6 sm:px-6 sm:pt-16 sm:pb-0 md:gap-x-10 lg:gap-x-12 lg:px-8">
        {/* Intro Copy — Mobile: top row with JOY TRIBE eyebrow; Desktop: right column, left-aligned */}
        <div className="relative z-10 max-w-md sm:col-span-7 sm:col-start-6 sm:row-start-2 sm:max-w-lg sm:self-end sm:text-left md:col-span-6 md:col-start-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E3A93B] sm:hidden">
            JOY TRIBE
          </p>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="mt-2 text-[1.9rem] font-bold leading-[1.1] tracking-[-0.02em] text-[#F7F1E8] sm:mt-0 sm:text-[1.95rem] md:text-[2.45rem] lg:text-[2.95rem] xl:text-[3.3rem]"
          >
            Have you ever wanted to be a part of the show?
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#C7BCB0] sm:mt-3 sm:max-w-md sm:text-[15px]">
            As a member of the Joy Tribe, we want to hear your voice. No matter
            where you are!
          </p>
        </div>

        {/* Mobile Centered Depth Wrapper (< sm); dissolves via sm:contents on desktop so portrait & nav become direct grid columns */}
        <div className="relative my-auto flex min-h-[310px] w-full items-center py-2 sm:contents">
          {/* Z-10: Navigation Cards
              - Mobile (< sm): Staggered depth pills emerging from behind Morayo
              - Desktop (sm+): Cleanly stacked compact cards in right column below subcopy (zero overlap) */}
          <nav
            aria-label="Primary studio sections"
            className="relative z-10 flex w-full flex-col gap-3 transition-transform duration-300 ease-out sm:col-span-7 sm:col-start-6 sm:row-start-3 sm:mt-5 sm:max-w-md sm:self-start sm:gap-3 md:col-span-6 md:col-start-7 lg:mt-6"
            style={{
              transform: 'translate3d(var(--nav-parallax-x, 0px), 0, 0)',
            }}
          >
            {/* BUTTON 1: Live Polls */}
            <div
              className={`ml-[76px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:ml-0 ${
                revealed
                  ? 'translate-x-0 opacity-100 delay-[70ms]'
                  : '-translate-x-10 opacity-0'
              }`}
            >
              <button
                id="tour-nav-polls"
                type="button"
                onClick={onScrollToPolls}
                className="group studio-glass relative flex min-h-[60px] w-full max-w-[330px] items-center rounded-2xl py-3 pr-4 pl-[66px] text-left transition-all duration-300 hover:translate-x-1.5 hover:border-[#E3A93B]/60 hover:bg-[#1B1614]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] sm:min-h-[58px] sm:max-w-none sm:px-5 sm:py-3 lg:min-h-[62px] lg:px-6 lg:py-3.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="text-[15px] font-bold tracking-tight text-[#F7F1E8] sm:text-base">
                      Live Polls
                    </span>
                    {activePollCount > 0 && (
                      <span className="inline-flex items-center rounded-full bg-[#E3A93B] px-2 py-0.5 text-[10px] font-extrabold leading-none text-[#110E0D] tabular-nums sm:text-[11px]">
                        {activePollCount} Live
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#C7BCB0]">
                    Vote live & see results
                  </p>
                </div>
              </button>
            </div>

            {/* BUTTON 2: Live Show */}
            <div
              className={`ml-[98px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:ml-0 ${
                revealed
                  ? 'translate-x-0 opacity-100 delay-[190ms]'
                  : '-translate-x-12 opacity-0'
              }`}
            >
              <Link
                id="tour-nav-live"
                to="/live-show"
                className="group studio-glass relative flex min-h-[60px] w-full max-w-[330px] items-center rounded-2xl py-3 pr-4 pl-[74px] text-left transition-all duration-300 hover:translate-x-1.5 hover:border-[#E04E36]/65 hover:bg-[#1B1614]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E04E36] sm:min-h-[58px] sm:max-w-none sm:px-5 sm:py-3 lg:min-h-[62px] lg:px-6 lg:py-3.5"
              >
                <div className="min-w-0">
                  <span className="block text-[15px] font-bold tracking-tight text-[#F7F1E8] sm:text-base">
                    Live Show
                  </span>
                  <p className="mt-0.5 text-xs text-[#C7BCB0]">
                    Questions, shoutouts &amp; hot takes
                  </p>
                </div>
              </Link>
            </div>

            {/* BUTTON 3: Request A Topic */}
            <div
              className={`ml-[112px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:ml-0 ${
                revealed
                  ? 'translate-x-0 opacity-100 delay-[310ms]'
                  : '-translate-x-14 opacity-0'
              }`}
            >
              <Link
                id="tour-nav-couch"
                to="/browns-couch"
                className="group studio-glass relative flex min-h-[60px] w-full max-w-[330px] items-center rounded-2xl py-3 pr-4 pl-[60px] text-left transition-all duration-300 hover:translate-x-1.5 hover:border-[#E3A93B]/60 hover:bg-[#1B1614]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] sm:min-h-[58px] sm:max-w-none sm:px-5 sm:py-3 lg:min-h-[62px] lg:px-6 lg:py-3.5"
              >
                <div className="min-w-0">
                  <span className="block text-[15px] font-bold tracking-tight text-[#F7F1E8] sm:text-base">
                    Request A Topic
                  </span>
                  <p className="mt-0.5 text-xs text-[#C7BCB0]">
                    Stories &amp; topic requests
                  </p>
                </div>
              </Link>
            </div>
          </nav>

          {/* Z-20: Morayo & Mustard-Gold Velvet Armchair Cutout
              - Mobile (< sm): Anchored left inside centered depth stage with soft bottom fade
              - Desktop (sm+): Scaled prominently to anchor the entire left column */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 -left-12 z-20 w-[212px] select-none transition-transform duration-300 ease-out sm:static sm:col-span-5 sm:col-start-1 sm:row-span-4 sm:row-start-1 sm:flex sm:h-full sm:w-full sm:items-end sm:justify-center md:col-span-6"
            style={{
              transform:
                'translate3d(var(--parallax-x, 0px), var(--parallax-y, 0px), 0)',
            }}
          >
            <img
              ref={heroImgRef}
              src="/images/morayo-hero-cutout.webp"
              alt="Morayo Afolabi-Brown seated in her signature mustard-gold studio armchair"
              width={575}
              height={815}
              onLoad={signalImageReady}
              onError={signalImageReady}
              className="block max-h-[330px] w-full object-contain object-bottom drop-shadow-[0_24px_44px_rgba(0,0,0,0.75)] [mask-image:linear-gradient(to_bottom,black_80%,transparent_100%)] sm:h-[78dvh] sm:max-h-[760px] sm:w-auto sm:max-w-full sm:[mask-image:none] md:h-[82dvh] md:max-h-[820px] lg:h-[86dvh] lg:max-h-[860px]"
            />
          </div>
        </div>
      </div>

      {/* Bottom studio floor gradient melt into the Live Polls section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-[#110E0D] via-[#110E0D]/75 to-transparent"
      />

      {/* Quiet bottom-right scroll cue */}
      <button
        type="button"
        onClick={onScrollToPolls}
        className="absolute right-5 bottom-4 z-30 hidden items-center text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C7BCB0] transition hover:text-[#E3A93B] sm:inline-flex"
      >
        <span>Scroll to Polls</span>
      </button>
    </section>
  );
}
