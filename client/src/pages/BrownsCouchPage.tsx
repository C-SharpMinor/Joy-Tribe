import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { RubberBandContainer } from '../components/RubberBandContainer';
import { TopicsTab } from '../components/TopicsTab';
import { ViewerHeader } from '../components/ViewerHeader';
import type { AsyncSubmissionType } from '../types/joyTribe';

interface AccordionPanelConfig {
  id: AsyncSubmissionType;
  title: string;
  imageSrc: string;
  imageAlt: string;
  imagePositionClass: string;
  accent: 'gold' | 'rose';
  accentColor: string;
  badgeClasses: string;
}

const ACCORDION_PANELS: AccordionPanelConfig[] = [
  {
    id: 'browns_couch',
    title: "Brown's Couch Story",
    imageSrc: '/images/browns-couch-bg.webp',
    imageAlt: "Morayo and guest in deep conversation on Brown's Couch",
    imagePositionClass: 'object-center',
    accent: 'gold',
    accentColor: '#E3A93B',
    badgeClasses: 'border-[#E3A93B]/45 bg-[#E3A93B]/15 text-[#E3A93B]',
  },
  {
    id: 'topic_idea',
    title: 'Show Topic Request',
    imageSrc: '/images/topic-request-bg.webp',
    imageAlt: 'Morayo Afolabi-Brown on set of The Morayo Show',
    imagePositionClass: 'object-[50%_18%]',
    accent: 'rose',
    accentColor: '#C92466',
    badgeClasses: 'border-[#C92466]/55 bg-[#C92466]/20 text-[#F48DB4]',
  },
];

type MobileFormPhase = 'closed' | 'opening' | 'open' | 'closing';

// Deliberate ease-in shrink duration so viewers clearly watch the form retract into its button.
const MOBILE_SHRINK_MS = 470;

export function BrownsCouchPage() {
  const [searchParams] = useSearchParams();
  const initialPanel: AsyncSubmissionType =
    searchParams.get('tab') === 'topic' ? 'topic_idea' : 'browns_couch';

  // Desktop horizontal image accordion state
  const [activePanel, setActivePanel] =
    useState<AsyncSubmissionType>(initialPanel);

  // Mobile inline button-originated form state (starts closed on the normal prompt view)
  const [mobileForm, setMobileForm] = useState<AsyncSubmissionType | null>(null);
  const [mobilePhase, setMobilePhase] = useState<MobileFormPhase>('closed');
  // Tracked independently so minimizing Show Topic Request keeps its background visible!
  const [mobileBackdrop, setMobileBackdrop] =
    useState<AsyncSubmissionType>(initialPanel);

  const shrinkTimerRef = useRef<number | null>(null);
  const rafOneRef = useRef<number | null>(null);
  const rafTwoRef = useRef<number | null>(null);

  const clearMobileTimers = () => {
    if (shrinkTimerRef.current !== null) {
      window.clearTimeout(shrinkTimerRef.current);
      shrinkTimerRef.current = null;
    }
    if (rafOneRef.current !== null) {
      window.cancelAnimationFrame(rafOneRef.current);
      rafOneRef.current = null;
    }
    if (rafTwoRef.current !== null) {
      window.cancelAnimationFrame(rafTwoRef.current);
      rafTwoRef.current = null;
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return () => clearMobileTimers();
  }, []);

  const expandMobileForm = (target: AsyncSubmissionType) => {
    setMobileBackdrop(target);
    setMobileForm(target);
    setMobilePhase('opening');
    // Double RAF guarantees the browser commits the collapsed origin frame before expanding.
    rafOneRef.current = window.requestAnimationFrame(() => {
      rafTwoRef.current = window.requestAnimationFrame(() => {
        setMobilePhase('open');
      });
    });
  };

  const handleMobileToggle = (target: AsyncSubmissionType) => {
    clearMobileTimers();

    // Case 1: Nothing open -> grow smoothly out of the clicked button.
    if (mobileForm === null || mobilePhase === 'closed') {
      expandMobileForm(target);
      return;
    }

    // Case 2: Clicking the already-open button -> ease back smoothly into button, keeping current backdrop.
    if (mobileForm === target && mobilePhase !== 'closing') {
      setMobilePhase('closing');
      shrinkTimerRef.current = window.setTimeout(() => {
        shrinkTimerRef.current = null;
        setMobileForm(null);
        setMobilePhase('closed');
      }, MOBILE_SHRINK_MS);
      return;
    }

    // Case 3: Clicking the OTHER button while one form is open ->
    // First ease the open form back into its origin button, THEN expand the new form.
    setMobilePhase('closing');
    shrinkTimerRef.current = window.setTimeout(() => {
      shrinkTimerRef.current = null;
      expandMobileForm(target);
    }, MOBILE_SHRINK_MS);
  };

  const isMobileExpanded = mobilePhase === 'open';
  const showTopicBackdropMobile = mobileBackdrop === 'topic_idea';

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#110E0D] text-[#F7F1E8]">
      {/* Desktop Sticky Studio Header (hidden on mobile; persistent Liquid Glass bottom dock lives in ViewerLayout) */}
      <ViewerHeader activeSection="browns-couch" variant="sticky-solid" />

      {/* ============================================================
          MOBILE VIEW (< sm): No Image Accordion.
          Lightly darkened clearly visible fixed background photos + top text-only
          side-by-side buttons + idle statement + smooth sequential inline shrink/expand form.
         ============================================================ */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden sm:hidden"
      >
        <img
          src="/images/browns-couch-bg.webp"
          alt=""
          className={`absolute inset-0 h-full w-full object-cover object-center brightness-[0.82] transition-opacity duration-500 ease-out ${
            showTopicBackdropMobile ? 'opacity-0' : 'opacity-100'
          }`}
        />
        <img
          src="/images/topic-request-bg.webp"
          alt=""
          className={`absolute inset-0 h-full w-full object-cover object-[50%_18%] brightness-[0.82] transition-opacity duration-500 ease-out ${
            showTopicBackdropMobile ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(17,14,13,0.38) 0%, rgba(17,14,13,0.22) 45%, rgba(17,14,13,0.5) 100%)',
          }}
        />
        <div className="studio-grain absolute inset-0" />
      </div>

      <RubberBandContainer className="relative z-10 flex flex-1 flex-col sm:hidden">
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-6 pb-28">
          {/* Top Side-by-Side Text-Only Trigger Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              id="mobile-couch-button"
              type="button"
              aria-expanded={mobileForm === 'browns_couch' && isMobileExpanded}
              onClick={() => handleMobileToggle('browns_couch')}
              className={`flex min-h-[52px] items-center justify-center rounded-2xl border px-3 py-3 text-center text-xs font-extrabold tracking-wide transition-colors duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] ${
                mobileForm === 'browns_couch' && mobilePhase !== 'closing'
                  ? 'border-[#E3A93B] bg-[#E3A93B] text-[#110E0D]'
                  : 'border-[#F7F1E8]/28 bg-[#110E0D]/52 text-[#F7F1E8] backdrop-blur-md hover:border-[#E3A93B]/65'
              }`}
            >
              Brown&apos;s Couch
            </button>

            <button
              id="mobile-topic-button"
              type="button"
              aria-expanded={mobileForm === 'topic_idea' && isMobileExpanded}
              onClick={() => handleMobileToggle('topic_idea')}
              className={`flex min-h-[52px] items-center justify-center rounded-2xl border px-3 py-3 text-center text-xs font-extrabold tracking-wide transition-colors duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C92466] ${
                mobileForm === 'topic_idea' && mobilePhase !== 'closing'
                  ? 'border-[#C92466] bg-[#C92466] text-[#FFF8FA]'
                  : 'border-[#F7F1E8]/28 bg-[#110E0D]/52 text-[#F7F1E8] backdrop-blur-md hover:border-[#C92466]/70'
              }`}
            >
              Show Topic Request
            </button>
          </div>

          {/* Idle Page Statement (visible when no form is expanded) */}
          {mobileForm === null && (
            <div className="animate-studio-fade-up my-auto py-12 text-center">
              <h1
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-3xl font-bold leading-snug tracking-[-0.015em] text-[#F7F1E8] drop-shadow-[0_3px_14px_rgba(0,0,0,0.75)]"
              >
                You can let us know what topics you&apos;d like us to discuss
              </h1>
              <p className="mt-3 text-sm font-medium text-[#F7F1E8]/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                Click the Brown&apos;s couch or Show Topic button
              </p>
            </div>
          )}

          {/* Inline Growing/Shrinking Form */}
          {mobileForm !== null && (
            <div
              className={`mt-4 grid transition-[grid-template-rows] ${
                isMobileExpanded
                  ? 'grid-rows-[1fr] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                  : 'grid-rows-[0fr] duration-[460ms] ease-[cubic-bezier(0.45,0,0.85,0.4)]'
              }`}
            >
              <div className="overflow-hidden">
                <div
                  className={`transition-[transform,opacity] ${
                    mobileForm === 'browns_couch'
                      ? 'origin-top-left'
                      : 'origin-top-right'
                  } ${
                    isMobileExpanded
                      ? 'scale-100 opacity-100 duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                      : 'scale-[0.18] opacity-0 duration-[360ms] ease-[cubic-bezier(0.45,0,0.85,0.4)]'
                  }`}
                >
                  <TopicsTab
                    key={mobileForm}
                    selectedType={mobileForm}
                    accent={mobileForm === 'topic_idea' ? 'rose' : 'gold'}
                    variant="inline-flow"
                  />
                </div>
              </div>
            </div>
          )}
        </main>
      </RubberBandContainer>

      {/* ============================================================
          DESKTOP VIEW (sm+): Dual-Panel Interactive Horizontal Image Accordion
          Vivid photography matching mobile visibility + cleanly centered form.
         ============================================================ */}
      <RubberBandContainer className="hidden flex-1 sm:flex sm:flex-col">
        <h1 className="sr-only">
          Request A Topic — Brown&apos;s Couch Stories and Show Topic Requests
        </h1>

        <main
          aria-label="Brown's Couch and Show Topic Request selector"
          className="flex flex-1 sm:min-h-[calc(100dvh-64px)] sm:flex-row sm:overflow-hidden"
        >
          {ACCORDION_PANELS.map((panel, index) => {
            const isActive = activePanel === panel.id;
            const isFirst = index === 0;

            return (
              <section
                key={panel.id}
                id={`accordion-panel-${panel.id}`}
                aria-label={panel.title}
                className={`relative overflow-hidden transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isFirst ? 'border-r border-[#F7F1E8]/14' : ''
                } ${
                  isActive
                    ? 'flex-[5.5] min-w-0'
                    : 'flex-[0.9] min-w-[78px] max-w-[104px] md:min-w-[96px] md:max-w-[148px]'
                }`}
              >
                {/* Full-Bleed Vivid Backdrop Photograph (matches mobile brightness) */}
                <img
                  src={panel.imageSrc}
                  alt={panel.imageAlt}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                    panel.imagePositionClass
                  } ${
                    isActive
                      ? 'scale-100 brightness-[0.86]'
                      : 'scale-110 brightness-[0.68]'
                  }`}
                />

                {/* Soft Studio Scrim (matching mobile vividness while preserving form contrast) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    background: isActive
                      ? 'linear-gradient(180deg, rgba(17,14,13,0.34) 0%, rgba(17,14,13,0.2) 45%, rgba(17,14,13,0.46) 100%)'
                      : 'linear-gradient(180deg, rgba(17,14,13,0.28) 0%, rgba(17,14,13,0.52) 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="studio-grain pointer-events-none absolute inset-0"
                />

                {/* COLLAPSED STATE: Vertical Editorial Side Rail (Text-Only, Zero Arrows) */}
                {!isActive && (
                  <button
                    id={`accordion-trigger-${panel.id}`}
                    type="button"
                    aria-expanded={false}
                    aria-controls={`accordion-panel-${panel.id}`}
                    onClick={() => setActivePanel(panel.id)}
                    className="group relative z-10 flex h-full w-full cursor-pointer flex-col items-center justify-between px-3 py-8 text-center transition-colors duration-300 hover:bg-[#110E0D]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E3A93B]"
                  >
                    <span
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur-md ${panel.badgeClasses}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: panel.accentColor }}
                      />
                      <span>{isFirst ? '01' : '02'}</span>
                    </span>

                    <div className="flex flex-1 items-center justify-center">
                      <span
                        style={{ fontFamily: 'var(--font-display)' }}
                        className="writing-vertical-rl rotate-180 overflow-visible text-clip whitespace-normal text-xl font-bold tracking-[0.04em] text-[#F7F1E8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] transition-colors group-hover:text-white md:text-2xl"
                      >
                        {panel.title}
                      </span>
                    </div>

                    <span className="rounded-full border border-[#F7F1E8]/28 bg-[#110E0D]/60 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F7F1E8] backdrop-blur-md transition group-hover:border-[#E3A93B]">
                      Open
                    </span>
                  </button>
                )}

                {/* ACTIVE STATE: Vivid Full Photo Environment + Centered Frosted Glass Form */}
                {isActive && (
                  <div className="relative z-10 flex h-full w-full items-center justify-center px-5 py-8 md:px-8 lg:px-12">
                    <div className="animate-studio-fade-up mx-auto w-full max-w-xl">
                      <TopicsTab
                        selectedType={panel.id}
                        accent={panel.accent}
                        variant="card"
                      />
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </main>
      </RubberBandContainer>
    </div>
  );
}
