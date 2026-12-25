import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
} from 'react';
import type { TourCompletionStatus } from '../lib/onboardingStorage';

interface TourStep {
  id: string;
  targetId: string | null;
  eyebrow: string;
  title: string;
  description: string;
  accentColor: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    targetId: null,
    eyebrow: 'Welcome to Joy Tribe',
    title: "You're Live With The Morayo Show",
    description:
      'Take a quick 15-second walkthrough of how to vote in studio polls, send messages live on air, and share stories for Brown’s Couch—no login required.',
    accentColor: '#E3A93B',
  },
  {
    id: 'polls',
    targetId: 'tour-nav-polls',
    eyebrow: 'Step 1 of 3 · Live Polls',
    title: 'Vote Live With One Tap',
    description:
      'Tap Live Polls to glide straight down to today’s active polls. Cast your anonymous vote and watch studio results update in real time.',
    accentColor: '#E3A93B',
  },
  {
    id: 'live-show',
    targetId: 'tour-nav-live',
    eyebrow: 'Step 2 of 3 · Live Show',
    title: 'Message the Studio Desk On Air',
    description:
      'Have a question for today’s guest, a birthday shoutout, or a bold hot take? Send it directly to the producer desk to be read live.',
    accentColor: '#E04E36',
  },
  {
    id: 'browns-couch',
    targetId: 'tour-nav-couch',
    eyebrow: "Step 3 of 3 · Brown's Couch",
    title: 'Stories & Episode Topic Requests',
    description:
      'Switch smoothly between sharing a private personal story for Brown’s Couch or pitching a conversation topic for an upcoming episode.',
    accentColor: '#C92466',
  },
];

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
  viewportW: number;
  viewportH: number;
}

interface OnboardingTourProps {
  onClose: (reason: TourCompletionStatus) => void;
}

const SPOTLIGHT_PAD = 6;

export function OnboardingTour({ onClose }: OnboardingTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);

  const currentStep = TOUR_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  const measureTarget = useCallback(() => {
    const targetId = currentStep.targetId;
    if (!targetId) {
      setRect(null);
      return;
    }

    const el = document.getElementById(targetId);
    if (!el) {
      setRect(null);
      return;
    }

    const box = el.getBoundingClientRect();
    setRect({
      top: Math.max(8, box.top - SPOTLIGHT_PAD),
      left: Math.max(8, box.left - SPOTLIGHT_PAD),
      width: Math.min(window.innerWidth - 16, box.width + SPOTLIGHT_PAD * 2),
      height: box.height + SPOTLIGHT_PAD * 2,
      viewportW: window.innerWidth,
      viewportH: window.innerHeight,
    });
  }, [currentStep.targetId]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(measureTarget);
    const handleViewportChange = () => measureTarget();

    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange);
    };
  }, [measureTarget]);

  const handleNext = useCallback(() => {
    if (isLast) {
      onClose('completed');
    } else {
      setStepIndex((prev) => prev + 1);
    }
  }, [isLast, onClose]);

  const handleBack = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  // Keyboard support: Escape closes, Arrow keys step through.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose('dismissed');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' && !isFirst) {
        e.preventDefault();
        handleBack();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBack, handleNext, isFirst, onClose]);

  // Compute non-overlapping popover placement relative to spotlighted target.
  const getCardStyle = (): CSSProperties => {
    if (!rect) {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };
    }

    const cardWidth = Math.min(344, rect.viewportW - 32);
    const spaceBelow = rect.viewportH - (rect.top + rect.height);
    const placeBelow = spaceBelow >= 235;
    const clampedLeft = Math.max(
      16,
      Math.min(rect.left, rect.viewportW - cardWidth - 16)
    );

    if (placeBelow) {
      return {
        top: `${rect.top + rect.height + 14}px`,
        left: `${clampedLeft}px`,
        width: `${cardWidth}px`,
      };
    }

    return {
      bottom: `${Math.max(16, rect.viewportH - rect.top + 14)}px`,
      left: `${clampedLeft}px`,
      width: `${cardWidth}px`,
    };
  };

  return (
    <div
      id="onboarding-tour-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-tour-title"
      aria-describedby="onboarding-tour-description"
      className="fixed inset-0 z-40"
    >
      {/* Dimmed Backdrop (when no spotlight target is active) */}
      {!rect && (
        <div
          aria-hidden="true"
          onClick={() => onClose('dismissed')}
          className="fixed inset-0 bg-[#0A0807]/78 backdrop-blur-[3px] transition-opacity duration-300"
        />
      )}

      {/* Spotlight Cutout Window with Soft Shadow Backdrop */}
      {rect && (
        <>
          <div
            aria-hidden="true"
            onClick={() => onClose('dismissed')}
            className="fixed inset-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed rounded-2xl transition-all duration-300 ease-out"
            style={{
              top: `${rect.top}px`,
              left: `${rect.left}px`,
              width: `${rect.width}px`,
              height: `${rect.height}px`,
              boxShadow: '0 0 0 9999px rgba(10, 8, 7, 0.76)',
              border: `2px solid ${currentStep.accentColor}`,
            }}
          />
        </>
      )}

      {/* Floating Frosted Guide Card */}
      <div
        style={getCardStyle()}
        className="studio-glass-strong fixed z-50 w-[min(356px,calc(100vw-32px))] rounded-3xl p-5 text-[#F7F1E8] shadow-[0_28px_72px_rgba(0,0,0,0.72)] transition-all duration-300 ease-out sm:p-6"
      >
        {/* Top Row: Eyebrow + Close/Skip */}
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[10px] font-bold uppercase tracking-[0.2em]"
            style={{ color: currentStep.accentColor }}
          >
            {currentStep.eyebrow}
          </span>
          <button
            id="tour-skip-button"
            type="button"
            onClick={() => onClose('dismissed')}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-[#C7BCB0] transition hover:bg-[#F7F1E8]/10 hover:text-[#F7F1E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B]"
          >
            Skip
          </button>
        </div>

        {/* Copy */}
        <h2
          id="onboarding-tour-title"
          style={{ fontFamily: 'var(--font-display)' }}
          className="mt-2.5 text-xl font-bold leading-snug text-[#F7F1E8] sm:text-2xl"
        >
          {currentStep.title}
        </h2>
        <p
          id="onboarding-tour-description"
          className="mt-2 text-xs leading-relaxed text-[#C7BCB0] sm:text-sm"
        >
          {currentStep.description}
        </p>

        {/* Progress Dots + Navigation Controls */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <div
            className="flex items-center gap-1.5"
            aria-label={`Step ${stepIndex + 1} of ${TOUR_STEPS.length}`}
          >
            {TOUR_STEPS.map((step, idx) => (
              <span
                key={step.id}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === stepIndex ? 'w-6' : 'w-1.5 bg-[#F7F1E8]/22'
                }`}
                style={
                  idx === stepIndex
                    ? { backgroundColor: currentStep.accentColor }
                    : undefined
                }
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                id="tour-back-button"
                type="button"
                onClick={handleBack}
                className="min-h-[38px] rounded-xl border border-[#F7F1E8]/18 bg-[#F7F1E8]/[0.05] px-3.5 py-2 text-xs font-semibold text-[#F7F1E8] transition hover:bg-[#F7F1E8]/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B]"
              >
                Back
              </button>
            )}
            <button
              id="tour-next-button"
              type="button"
              onClick={handleNext}
              className="min-h-[38px] rounded-xl bg-[#E3A93B] px-4 py-2 text-xs font-extrabold text-[#110E0D] shadow-[0_8px_20px_rgba(227,169,59,0.28)] transition hover:bg-[#F0BC56] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F1E8]"
            >
              {isFirst ? 'Start Guide →' : isLast ? "Let's Join In" : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
