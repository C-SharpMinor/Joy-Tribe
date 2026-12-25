import { useEffect, useRef, useState } from 'react';

const MIN_SPLASH_MS = 1000;
const SLOW_HINT_MS = 2300;
const SAFETY_RELEASE_MS = 5500;
const ZOOM_DURATION_MS = 680;
const REDUCED_MOTION_EXIT_MS = 320;

interface SplashScreenProps {
  /** True once critical above-the-fold data (hero image + initial polls fetch) has settled. */
  isReady: boolean;
  /** Called once the zoom-in reveal finishes and the overlay can unmount. */
  onComplete: () => void;
}

export function SplashScreen({ isReady, onComplete }: SplashScreenProps) {
  const [minHoldElapsed, setMinHoldElapsed] = useState(false);
  const [slowHintVisible, setSlowHintVisible] = useState(false);
  const [safetyElapsed, setSafetyElapsed] = useState(false);
  const completedRef = useRef(false);

  // Schedule minimum display duration, slow-network reassurance label, and safety cap.
  useEffect(() => {
    const minTimer = window.setTimeout(() => {
      setMinHoldElapsed(true);
    }, MIN_SPLASH_MS);

    const hintTimer = window.setTimeout(() => {
      setSlowHintVisible(true);
    }, SLOW_HINT_MS);

    const safetyTimer = window.setTimeout(() => {
      setSafetyElapsed(true);
    }, SAFETY_RELEASE_MS);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(hintTimer);
      window.clearTimeout(safetyTimer);
    };
  }, []);

  const isZooming = (minHoldElapsed && isReady) || safetyElapsed;
  const isBreathing = minHoldElapsed && !isZooming;

  // Once the zoom transition starts, notify parent after the animation concludes.
  useEffect(() => {
    if (!isZooming || completedRef.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReduced ? REDUCED_MOTION_EXIT_MS : ZOOM_DURATION_MS;

    const finishTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    }, duration);

    return () => window.clearTimeout(finishTimer);
  }, [isZooming, onComplete]);

  const logoAnimationClass = isZooming
    ? 'animate-splash-zoom-out'
    : isBreathing
      ? 'animate-splash-breathe'
      : 'animate-splash-pop';

  return (
    <div
      id="studio-splash-screen"
      role="status"
      aria-live="polite"
      aria-label="Loading The Morayo Show Joy Tribe"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#110E0D] ${
        isZooming ? 'animate-splash-backdrop-fade pointer-events-none' : ''
      }`}
    >
      {/* Warm studio key light behind logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(227, 169, 59, 0.16) 0%, rgba(224, 78, 54, 0.05) 36%, rgba(17, 14, 13, 0) 68%)',
        }}
      />
      <div
        aria-hidden="true"
        className="studio-grain pointer-events-none absolute inset-0"
      />

      {/* Centered Logo Stage */}
      <div className="relative flex flex-col items-center px-6">
        <img
          src="/images/tms-logo.png"
          alt="The Morayo Show"
          width={349}
          height={182}
          className={`w-48 select-none object-contain brightness-0 invert drop-shadow-[0_12px_36px_rgba(227,169,59,0.22)] will-change-transform sm:w-60 ${logoAnimationClass}`}
        />

        {/* Quiet status caption only shown on genuinely slow connections */}
        <p
          className={`mt-6 text-xs font-medium uppercase tracking-[0.22em] text-[#C7BCB0] transition-opacity duration-500 ${
            isBreathing && slowHintVisible ? 'opacity-80' : 'opacity-0'
          }`}
        >
          Connecting to studio&hellip;
        </p>
      </div>
    </div>
  );
}
