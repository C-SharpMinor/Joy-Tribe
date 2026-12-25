import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { TopicsTab } from '../components/TopicsTab';
import { ViewerHeader } from '../components/ViewerHeader';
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

export function BrownsCouchPage() {
  const [searchParams] = useSearchParams();
  const initialPanel: AsyncSubmissionType =
    searchParams.get('tab') === 'topic' ? 'topic_idea' : 'browns_couch';

  const [activePanel, setActivePanel] =
    useState<AsyncSubmissionType>(initialPanel);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-[#110E0D] text-[#F7F1E8]">
      <ViewerHeader activeSection="browns-couch" variant="sticky-solid" />

      {/* Accessible screen-reader page heading */}
      <h1 className="sr-only">
        Brown&apos;s Couch Stories and Show Topic Requests
      </h1>

      {/* ============================================================
          Dual-Panel Interactive Image Accordion
          Desktop (md+): Horizontal flex accordion (inactive eases smoothly to side rail)
          Mobile (<md): Vertical photo accordion (inactive collapses to compact photo banner)
         ============================================================ */}
      <main
        aria-label="Brown's Couch and Show Topic Request selector"
        className="flex flex-1 flex-col md:min-h-[calc(100dvh-64px)] md:flex-row md:overflow-hidden"
      >
        {ACCORDION_PANELS.map((panel, index) => {
          const isActive = activePanel === panel.id;
          const isFirst = index === 0;

          return (
            <section
              key={panel.id}
              id={`accordion-panel-${panel.id}`}
              aria-label={panel.title}
              className={`relative overflow-hidden transition-[flex-grow,min-height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isFirst
                  ? 'border-b border-[#F7F1E8]/14 md:border-r md:border-b-0'
                  : ''
              } ${
                isActive
                  ? 'flex-1 md:flex-[5.5] md:min-w-0'
                  : 'h-[82px] shrink-0 md:h-auto md:flex-[0.9] md:min-w-[96px] md:max-w-[148px]'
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

              {/* ============================================================
                  COLLAPSED STATE: Interactive Side Rail (Desktop) / Photo Strip (Mobile)
                 ============================================================ */}
              {!isActive && (
                <button
                  id={`accordion-trigger-${panel.id}`}
                  type="button"
                  aria-expanded={false}
                  aria-controls={`accordion-panel-${panel.id}`}
                  onClick={() => setActivePanel(panel.id)}
                  className="group relative z-10 flex h-full w-full cursor-pointer items-center justify-between px-5 text-left transition-colors duration-300 hover:bg-[#110E0D]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E3A93B] md:flex-col md:justify-between md:px-3 md:py-8 md:text-center"
                >
                  {/* Top / Left Eyebrow Accent Dot */}
                  <span
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur-md md:px-2 ${panel.badgeClasses}`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: panel.accentColor }}
                    />
                    <span className="md:hidden">Switch</span>
                    <span className="hidden md:inline">
                      {isFirst ? '01' : '02'}
                    </span>
                  </span>

                  {/* Title — horizontal on mobile strip, vertical editorial rail on desktop */}
                  <div className="min-w-0 flex-1 px-3 md:flex md:items-center md:justify-center md:px-0">
                    <span
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="block truncate text-lg font-bold tracking-wide text-[#F7F1E8] transition-colors group-hover:text-white md:writing-vertical-rl md:rotate-180 md:overflow-visible md:text-clip md:whitespace-normal md:text-2xl md:tracking-[0.04em]"
                    >
                      {panel.title}
                    </span>
                    <span className="block truncate text-xs text-[#C7BCB0] md:hidden">
                      {panel.collapsedSubtitle}
                    </span>
                  </div>

                  {/* Expand Cue Icon */}
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F7F1E8]/25 bg-[#110E0D]/60 text-sm font-bold text-[#F7F1E8] backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:border-[#E3A93B]"
                  >
                    <span className="md:hidden">↕</span>
                    <span className="hidden md:inline">
                      {isFirst ? '→' : '←'}
                    </span>
                  </span>
                </button>
              )}

              {/* ============================================================
                  ACTIVE STATE: Full Photo Environment + Frosted Glass Form
                 ============================================================ */}
              {isActive && (
                <div className="relative z-10 flex h-full w-full flex-col justify-between px-4 py-7 sm:px-8 md:py-10 lg:px-12">
                  {/* Top Editorial Pill */}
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
                      className="hidden items-center gap-1.5 rounded-full border border-[#F7F1E8]/18 bg-[#110E0D]/65 px-3.5 py-1.5 text-xs font-semibold text-[#F7F1E8] backdrop-blur-md transition hover:border-[#E3A93B]/60 hover:text-[#E3A93B] sm:inline-flex"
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

                  {/* Form Container — balanced so the background photo breathes around it */}
                  <div className="mx-auto my-auto w-full max-w-5xl py-6 md:py-8">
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
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}
