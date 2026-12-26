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

      {/* Main Composition Stage (Locks Morayo Z-20 & Buttons Z-10) */}
      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 pt-20 pb-8 sm:px-6 md:justify-end md:pt-24 md:pb-12 lg:px-8">
        {/* Editorial Intro Copy — mobile shows JOY TRIBE eyebrow; desktop omits eyebrow */}
        <div className="relative z-10 max-w-md md:ml-auto md:mb-auto md:max-w-lg md:pt-4 md:text-right lg:pt-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E3A93B] md:hidden">
            JOY TRIBE
          </p>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="mt-2 text-3xl font-bold leading-[1.12] tracking-[-0.02em] text-[#F7F1E8] sm:text-4xl md:mt-0 lg:text-[3.35rem]"
          >
            Have you ever wanted to be a part of the show?
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#C7BCB0] sm:text-[15px] md:ml-auto md:max-w-md">
            As a member of the Joy Tribe, we want to hear your voice. No matter
            where you are!
          </p>
        </div>

        {/* Interactive Depth Zone: Buttons Z-10 behind Morayo cutout Z-20 */}
        <div className="relative mt-auto flex min-h-[395px] w-full items-center pt-4 sm:min-h-[440px] md:min-h-[430px] md:pt-0 lg:min-h-[470px]">
          {/* Z-10: The 3 Diagonally Staggered Nav Buttons (no side bars, no arrows) */}
          <nav
            aria-label="Primary studio sections"
            className="relative z-10 flex w-full flex-col gap-3.5 pb-6 transition-transform duration-300 ease-out sm:gap-4 md:gap-5 md:pb-10"
            style={{
              transform: 'translate3d(var(--nav-parallax-x, 0px), 0, 0)',
            }}
          >
            {/* BUTTON 1: Live Polls — left edge physically tucks behind Morayo's shoulder/arm */}
            <div
              className={`ml-[82px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:ml-[142px] md:ml-[248px] lg:ml-[345px] xl:ml-[390px] ${
                revealed
                  ? 'translate-x-0 opacity-100 delay-[70ms]'
                  : '-translate-x-14 opacity-0'
              }`}
            >
              <button
                id="tour-nav-polls"
                type="button"
                onClick={onScrollToPolls}
                className="group studio-glass relative flex min-h-[64px] w-full max-w-[390px] items-center rounded-2xl py-3.5 pr-5 pl-[68px] text-left transition-all duration-300 hover:translate-x-2 hover:border-[#E3A93B]/60 hover:bg-[#1B1614]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] sm:min-h-[72px] sm:pl-[96px] sm:pr-6 md:w-[330px] md:pl-[92px] lg:w-[370px] lg:pl-[106px]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="text-[15px] font-bold tracking-tight text-[#F7F1E8] sm:text-base lg:text-lg">
                      Live Polls
                    </span>
                    {activePollCount > 0 && (
                      <span className="inline-flex items-center rounded-full bg-[#E3A93B] px-2 py-0.5 text-[10px] font-extrabold leading-none text-[#110E0D] tabular-nums sm:text-[11px]">
                        {activePollCount} Live
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#C7BCB0]">
                    Vote live &amp; see results
                  </p>
                </div>
              </button>
            </div>

            {/* BUTTON 2: Live Show — stepped down & right */}
            <div
              className={`ml-[102px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:ml-[196px] md:ml-[332px] lg:ml-[450px] xl:ml-[505px] ${
                revealed
                  ? 'translate-x-0 opacity-100 delay-[190ms]'
                  : '-translate-x-16 opacity-0'
              }`}
            >
              <Link
                id="tour-nav-live"
                to="/live-show"
                className="group studio-glass relative flex min-h-[64px] w-full max-w-[350px] items-center rounded-2xl py-3.5 pr-5 pl-[58px] text-left transition-all duration-300 hover:translate-x-2 hover:border-[#E04E36]/65 hover:bg-[#1B1614]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E04E36] sm:min-h-[72px] sm:pl-6 sm:pr-6 md:w-[310px] lg:w-[345px]"
              >
                <div className="min-w-0">
                  <span className="block text-[15px] font-bold tracking-tight text-[#F7F1E8] sm:text-base lg:text-lg">
                    Live Show
                  </span>
                  <p className="mt-0.5 text-xs text-[#C7BCB0]">
                    Questions, shoutouts &amp; hot takes
                  </p>
                </div>
              </Link>
            </div>

            {/* BUTTON 3: Request A Topic — stepped further down & right */}
            <div
              className={`ml-[118px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:ml-[242px] md:ml-[405px] lg:ml-[540px] xl:ml-[615px] ${
                revealed
                  ? 'translate-x-0 opacity-100 delay-[310ms]'
                  : '-translate-x-20 opacity-0'
              }`}
            >
              <Link
                id="tour-nav-couch"
                to="/browns-couch"
                className="group studio-glass relative flex min-h-[64px] w-full max-w-[350px] items-center rounded-2xl py-3.5 pr-5 pl-[46px] text-left transition-all duration-300 hover:translate-x-2 hover:border-[#E3A93B]/60 hover:bg-[#1B1614]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] sm:min-h-[72px] sm:pl-6 sm:pr-6 md:w-[310px] lg:w-[350px]"
              >
                <div className="min-w-0">
                  <span className="block text-[15px] font-bold tracking-tight text-[#F7F1E8] sm:text-base lg:text-lg">
                    Request A Topic
                  </span>
                  <p className="mt-0.5 text-xs text-[#C7BCB0]">
                    Stories &amp; topic requests
                  </p>
                </div>
              </Link>
            </div>
          </nav>

          {/* Z-20: Foreground Cutout of Morayo & Mustard-Gold Velvet Armchair */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 -left-14 z-20 w-[238px] select-none transition-transform duration-300 ease-out sm:-left-10 sm:w-[312px] md:-bottom-12 md:-left-2 md:w-[355px] lg:left-3 lg:w-[445px] xl:left-6 xl:w-[495px]"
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
              className="block max-h-[72dvh] w-full object-contain object-bottom drop-shadow-[0_24px_44px_rgba(0,0,0,0.75)] md:max-h-[82dvh]"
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
        className="absolute right-5 bottom-4 z-30 hidden items-center text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C7BCB0] transition hover:text-[#E3A93B] md:inline-flex"
      >
        <span>Scroll to Polls</span>
      </button>
    </section>
  );
}
