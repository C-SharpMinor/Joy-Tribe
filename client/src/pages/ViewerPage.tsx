import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { HeroSection } from '../components/HeroSection';
import { LivePollTab } from '../components/LivePollTab';
import { OnboardingTour } from '../components/OnboardingTour';
import { RubberBandContainer } from '../components/RubberBandContainer';
import { SplashScreen } from '../components/SplashScreen';
import { ViewerHeader } from '../components/ViewerHeader';
import { useViewerShell } from '../context/viewerShellContext';
import { useLivePoll } from '../hooks/useLivePoll';
import { fetchLiveStatus } from '../lib/api';
import {
  hasSeenSplashThisSession,
  markSplashSeenThisSession,
  markTourFinished,
  shouldAutoShowTour,
  type TourCompletionStatus,
} from '../lib/onboardingStorage';

const YOUTUBE_STATUS_POLL_MS = 90_000;

export function ViewerPage() {
  const location = useLocation();
  const { setHideMobileDock, setActivePollCount, registerHomePollsHandler } =
    useViewerShell();
  const { polls, loading, error, applyPollUpdate, reload } = useLivePoll();

  const [showSplash, setShowSplash] = useState<boolean>(
    () => !hasSeenSplashThisSession()
  );
  const [heroImageReady, setHeroImageReady] = useState(false);
  const [heroScrolledPast, setHeroScrolledPast] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [isYoutubeLive, setIsYoutubeLive] = useState(false);

  const heroWrapperRef = useRef<HTMLDivElement | null>(null);
  const pollsSectionRef = useRef<HTMLElement | null>(null);
  const autoTourCheckedRef = useRef(false);

  const handleSplashComplete = useCallback(() => {
    markSplashSeenThisSession();
    setShowSplash(false);
  }, []);

  const handleHeroImageReady = useCallback(() => {
    setHeroImageReady(true);
  }, []);

  const scrollToPolls = useCallback(() => {
    pollsSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, []);

  const handleMobilePollsTap = useCallback(() => {
    if (heroScrolledPast) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      scrollToPolls();
    }
  }, [heroScrolledPast, scrollToPolls]);

  // Keep persistent ViewerLayout mobile bottom dock synced with splash state, poll badge, and tap handler.
  useEffect(() => {
    setHideMobileDock(showSplash);
    return () => setHideMobileDock(false);
  }, [setHideMobileDock, showSplash]);

  useEffect(() => {
    setActivePollCount(polls.length);
  }, [polls.length, setActivePollCount]);

  useEffect(() => {
    registerHomePollsHandler(handleMobilePollsTap);
    return () => registerHomePollsHandler(null);
  }, [handleMobilePollsTap, registerHomePollsHandler]);

  // Check whether Morayo is currently live on YouTube (cached server-side).
  useEffect(() => {
    let active = true;

    const refreshLiveStatus = () => {
      void fetchLiveStatus()
        .then((status) => {
          if (active) setIsYoutubeLive(status.isLive);
        })
        .catch(() => {
          if (active) setIsYoutubeLive(false);
        });
    };

    refreshLiveStatus();
    const interval = window.setInterval(
      refreshLiveStatus,
      YOUTUBE_STATUS_POLL_MS
    );

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const handleOpenTour = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const delay = window.scrollY > 40 ? 350 : 0;
    window.setTimeout(() => {
      setTourOpen(true);
    }, delay);
  }, []);

  const handleCloseTour = useCallback((reason: TourCompletionStatus) => {
    markTourFinished(reason);
    setTourOpen(false);
  }, []);

  // Switch desktop ViewerHeader to fixed-solid once scrolled below the hero.
  useEffect(() => {
    const heroEl = heroWrapperRef.current;
    if (!heroEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroScrolledPast(!entry.isIntersecting);
      },
      { threshold: 0.12 }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  // Support deep-linking directly to /#live-polls from sub-pages.
  useEffect(() => {
    if (showSplash || location.hash !== '#live-polls') return;
    const timer = window.setTimeout(() => {
      pollsSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [location.hash, showSplash]);

  // Auto-open the first-time visitor tour right after the hero buttons finish sliding out.
  useEffect(() => {
    if (showSplash || autoTourCheckedRef.current) return;
    autoTourCheckedRef.current = true;

    if (location.hash === '#live-polls' || !shouldAutoShowTour()) {
      return;
    }

    const timer = window.setTimeout(() => {
      setTourOpen(true);
    }, 850);

    return () => window.clearTimeout(timer);
  }, [location.hash, showSplash]);

  return (
    <div className="min-h-dvh bg-[#110E0D] text-[#F7F1E8]">
      {/* Fixed Overlays stay OUTSIDE RubberBandContainer */}
      {showSplash && (
        <SplashScreen
          isReady={heroImageReady && !loading}
          onComplete={handleSplashComplete}
        />
      )}

      {heroScrolledPast && (
        <ViewerHeader
          activeSection="home"
          variant="fixed-solid"
          activePollCount={polls.length}
          onOpenTour={handleOpenTour}
          onNavigatePolls={scrollToPolls}
        />
      )}

      {/* Rubber-Banded Scrollable Page Flow */}
      <RubberBandContainer>
        {/* Full-Viewport Depth Hero Stage */}
        <div ref={heroWrapperRef} className="relative">
          <ViewerHeader
            activeSection="home"
            variant="hero-overlay"
            activePollCount={polls.length}
            onOpenTour={handleOpenTour}
          />
          <HeroSection
            revealed={!showSplash}
            activePollCount={polls.length}
            onScrollToPolls={scrollToPolls}
            onHeroImageReady={handleHeroImageReady}
          />
        </div>

        {/* Live Polls Section (Smooth-Scroll Target Directly Below Hero) */}
        <main
          id="live-polls"
          ref={pollsSectionRef}
          className="relative scroll-mt-16 overflow-hidden bg-[#110E0D] px-4 py-16 sm:px-6 sm:py-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-72"
            style={{
              background:
                'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(227, 169, 59, 0.1) 0%, rgba(17, 14, 13, 0) 75%)',
            }}
          />

          <div className="relative mx-auto max-w-xl">
            <div className="mb-8 text-center">
              <p
                className={`text-[11px] font-bold uppercase tracking-[0.22em] ${
                  isYoutubeLive ? 'text-[#E3A93B]' : 'text-[#C7BCB0]'
                }`}
              >
                {isYoutubeLive ? 'ON AIR RIGHT NOW' : "WE'RE NOT LIVE RIGHT NOW"}
              </p>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#F7F1E8] sm:text-4xl"
              >
                Live Studio Polls
              </h2>
              <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#C7BCB0]">
                What&apos;s your opinion on these? We see the results in real
                time
              </p>
            </div>

            <LivePollTab
              polls={polls}
              loading={loading}
              error={error}
              onPollUpdated={applyPollUpdate}
              onRetry={reload}
            />
          </div>
        </main>

        {/* Subtle Show Broadcast Footer */}
        <footer className="border-t border-[#F7F1E8]/10 bg-[#0D0A09] px-4 pt-8 pb-28 text-center text-xs text-[#8F847A] sm:pb-8">
          <div className="mx-auto max-w-4xl space-y-1.5">
            <p className="font-semibold text-[#C7BCB0]">
              The Morayo Show · Joy Tribe
            </p>
            <p>
              Mondays to Thursdays · 11:00 AM WAT · News Central TV · TVC
              Entertainment · NTA Lagos
            </p>
            <p className="pt-1">
              <a
                href="https://themorayoshow.com"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#E3A93B] transition hover:text-[#F0BC56]"
              >
                themorayoshow.com
              </a>
            </p>
          </div>
        </footer>
      </RubberBandContainer>

      {/* First-Time Visitor Interactive Guide */}
      {tourOpen && <OnboardingTour onClose={handleCloseTour} />}
    </div>
  );
}