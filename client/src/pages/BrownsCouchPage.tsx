import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { CrossFadeIcon } from '../components/CrossFadeIcon';
import { RubberBandContainer } from '../components/RubberBandContainer';
import { TopicsTab } from '../components/TopicsTab';
import { ViewerHeader } from '../components/ViewerHeader';
import { ViewerMobileNav } from '../components/ViewerMobileNav';
import type { AsyncSubmissionType } from '../types/joyTribe';

interface AccordionPanelConfig {
  id: AsyncSubmissionType;
  eyebrow: string;
  title: string;
  collapsedSubtitle: string;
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
    eyebrow: '01 · Personal Stories',
    title: "Brown's Couch Story",
    collapsedSubtitle: 'Share privately for the couch',
    imageSrc: '/images/browns-couch-bg.webp',
    imageAlt: "Morayo and guest in deep conversation on Brown's Couch",
    imagePositionClass: 'object-center',
    accent: 'gold',
    accentColor: '#E3A93B',
    badgeClasses: 'border-[#E3A93B]/45 bg-[#E3A93B]/15 text-[#E3A93B]',
  },
  {
    id: 'topic_idea',
    eyebrow: '02 · Episode Pitches',
    title: 'Show Topic Request',
    collapsedSubtitle: 'Suggest an upcoming debate',
    imageSrc: '/images/topic-request-bg.webp',
    imageAlt: 'Morayo Afolabi-Brown on set of The Morayo Show',
    imagePositionClass: 'object-[50%_18%]',
    accent: 'rose',
    accentColor: '#C92466',
    badgeClasses: 'border-[#C92466]/55 bg-[#C92466]/20 text-[#F48DB4]',
  },
];

type MobileFormPhase = 'closed' | 'opening' | 'open' | 'closing';

const MOBILE_SHRINK_MS = 260;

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

    // Case 2: Clicking the already-open button -> shrink back into button and show idle prompt.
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
    // First shrink the open form back to its origin button, THEN expand the new form.
    setMobilePhase('closing');
    shrinkTimerRef.current = window.setTimeout(() => {
      shrinkTimerRef.current = null;
      expandMobileForm(target);
    }, MOBILE_SHRINK_MS);
  };

  const isMobileExpanded = mobilePhase === 'open';
  const showTopicBackdropMobile = mobileForm === 'topic_idea' && mobilePhase !== 'closed';

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#110E0D] text-[#F7F1E8]">
      {/* Desktop Sticky Studio Header (hidden on mobile in favor of Liquid Glass bottom dock) */}
      <ViewerHeader activeSection="browns-couch" variant="sticky-solid" />

      {/* ============================================================
          MOBILE VIEW (< md): No Image Accordion.
          Lightly darkened clearly visible background photos + top side-by-side
          buttons + idle page statement + sequential inline shrink/expand form.
         ============================================================ */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden md:hidden"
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
        {/* Light darkening veil so the imagery remains very clearly visible */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(17,14,13,0.38) 0%, rgba(17,14,13,0.22) 45%, rgba(17,14,13,0.5) 100%)',
          }}
        />
        <div className="studio-grain absolute inset-0" />
      </div>

      <RubberBandContainer className="relative z-10 flex flex-1 flex-col md:hidden">
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-6 pb-28">
          {/* Top Side-by-Side Trigger Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              id="mobile-couch-button"
              type="button"
              aria-expanded={mobileForm === 'browns_couch' && isMobileExpanded}
              onClick={() => handleMobileToggle('browns_couch')}
              className={`flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-center text-xs font-extrabold tracking-wide transition-colors duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A93B] ${
                mobileForm === 'browns_couch' && mobilePhase !== 'closing'
                  ? 'border-[#E3A93B] bg-[#E3A93B] text-[#110E0D]'
                  : 'border-[#F7F1E8]/28 bg-[#110E0D]/52 text-[#F7F1E8] backdrop-blur-md hover:border-[#E3A93B]/65'
              }`}
            >
              <span>Brown&apos;s Couch</span>
              <CrossFadeIcon
                activeKey={
                  mobileForm === 'browns_couch' && mobilePhase !== 'closing'
                    ? 'open'
                    : 'closed'
                }
                items={[
                  {
                    key: 'closed',
                    icon: (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      >
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    ),
                  },
                  {
                    key: 'open',
                    icon: (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      >
                        <path d="M5 12h14" />
                      </svg>
                    ),
                  },
                ]}
                className="h-3.5 w-3.5 shrink-0"
              />
            </button>

            <button
              id="mobile-topic-button"
              type="button"
              aria-expanded={mobileForm === 'topic_idea' && isMobileExpanded}
              onClick={() => handleMobileToggle('topic_idea')}
              className={`flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-center text-xs font-extrabold tracking-wide transition-colors duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C92466] ${
                mobileForm === 'topic_idea' && mobilePhase !== 'closing'
                  ? 'border-[#C92466] bg-[#C92466] text-[#FFF8FA]'
                  : 'border-[#F7F1E8]/28 bg-[#110E0D]/52 text-[#F7F1E8] backdrop-blur-md hover:border-[#C92466]/70'
              }`}
            >
              <span>Show Topic Request</span>
              <CrossFadeIcon
                activeKey={
                  mobileForm === 'topic_idea' && mobilePhase !== 'closing'
                    ? 'open'
                    : 'closed'
                }
                items={[
                  {
                    key: 'closed',
                    icon: (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      >
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    ),
                  },
                  {
                    key: 'open',
                    icon: (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      >
                        <path d="M5 12h14" />
                      </svg>
                    ),
                  },
                ]}
                className="h-3.5 w-3.5 shrink-0"
              />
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

          {/* Inline Growing/Shrinking Form Emerging From Clicked Button */}
          {mobileForm !== null && (
            <div
              className={`mt-4 grid transition-[grid-template-rows] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isMobileExpanded
                  ? 'grid-rows-[1fr] duration-[360ms]'
                  : 'grid-rows-[0fr] duration-[260ms]'
              }`}
            >
              <div className="overflow-hidden">
                <div
                  className={`transition-[transform,opacity] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileForm === 'browns_couch'
                      ? 'origin-top-left'
                      : 'origin-top-right'
                  } ${
                    isMobileExpanded
                      ? 'scale-100 opacity-100 duration-[360ms]'
                      : 'scale-[0.22] opacity-0 duration-[250ms]'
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
          DESKTOP VIEW (md+): Dual-Panel Interactive Horizontal Image Accordion
         ============================================================ */}
      <RubberBandContainer className="hidden flex-1 md:flex md:flex-col">
        <h1 className="sr-only">
          Brown&apos;s Couch Stories and Show Topic Requests
        </h1>

        <main
          aria-label="Brown's Couch and Show Topic Request selector"
          className="flex flex-1 md:min-h-[calc(100dvh-64px)] md:flex-row md:overflow-hidden"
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
                    : 'flex-[0.9] min-w-[96px] max-w-[148px]'
                }`}
              >
                {/* Full-Bleed Backdrop Photograph */}
                <img
                  src={panel.imageSrc}
                  alt={panel.imageAlt}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                    panel.imagePositionClass
                  } ${
                    isActive
                      ? 'scale-100 brightness-[0.68]'
                      : 'scale-110 brightness-[0.38]'
                  }`}
                />

                {/* Directional Studio Scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    background: isActive
                      ? 'linear-gradient(180deg, rgba(17,14,13,0.45) 0%, rgba(17,14,13,0.72) 48%, rgba(17,14,13,0.92) 100%)'
                      : 'linear-gradient(180deg, rgba(17,14,13,0.45) 0%, rgba(17,14,13,0.72) 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="studio-grain pointer-events-none absolute inset-0"
                />

                {/* COLLAPSED STATE: Vertical Editorial Side Rail */}
                {!isActive && (
                  <button
                    id={`accordion-trigger-${panel.id}`}
                    type="button"
                    aria-expanded={false}
                    aria-controls={`accordion-panel-${panel.id}`}
                    onClick={() => setActivePanel(panel.id)}
                    className="group relative z-10 flex h-full w-full cursor-pointer flex-col items-center justify-between px-3 py-8 text-center transition-colors duration-300 hover:bg-[#110E0D]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E3A93B]"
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
                        className="writing-vertical-rl rotate-180 overflow-visible text-clip whitespace-normal text-2xl font-bold tracking-[0.04em] text-[#F7F1E8] transition-colors group-hover:text-white"
                      >
                        {panel.title}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F7F1E8]/25 bg-[#110E0D]/60 text-sm font-bold text-[#F7F1E8] backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:border-[#E3A93B]"
                    >
                      {isFirst ? '→' : '←'}
                    </span>
                  </button>
                )}

                {/* ACTIVE STATE: Full Photo Environment + Frosted Glass Form */}
                {isActive && (
                  <div className="relative z-10 flex h-full w-full flex-col justify-between px-8 py-10 lg:px-12">
                    <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] backdrop-blur-md ${panel.badgeClasses}`}
                      >
                        {panel.eyebrow}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setActivePanel(
                            panel.id === 'browns_couch'
                              ? 'topic_idea'
                              : 'browns_couch'
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F1E8]/18 bg-[#110E0D]/65 px-3.5 py-1.5 text-xs font-semibold text-[#F7F1E8] backdrop-blur-md transition hover:border-[#E3A93B]/60 hover:text-[#E3A93B]"
                      >
                        <span>
                          Switch to{' '}
                          {panel.id === 'browns_couch'
                            ? 'Topic Request'
                            : "Brown's Couch"}
                        </span>
                        <span aria-hidden="true">⇄</span>
                      </button>
                    </div>

                    <div className="mx-auto my-auto w-full max-w-5xl py-8">
                      <div
                        className={`animate-studio-fade-up w-full max-w-xl ${
                          panel.id === 'topic_idea'
                            ? 'mx-auto lg:ml-auto lg:mr-0'
                            : 'mx-auto'
                        }`}
                      >
                        <TopicsTab
                          selectedType={panel.id}
                          accent={panel.accent}
                          variant="card"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </main>
      </RubberBandContainer>

      {/* Apple Liquid Glass Mobile Bottom Menu */}
      <ViewerMobileNav activeSection="browns-couch" />
    </div>
  );
}
