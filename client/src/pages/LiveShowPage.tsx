import { useEffect } from 'react';
import { Link } from 'react-router';
import { LiveShowTab } from '../components/LiveShowTab';
import { RubberBandContainer } from '../components/RubberBandContainer';
import { ViewerHeader } from '../components/ViewerHeader';
import { ViewerMobileNav } from '../components/ViewerMobileNav';

export function LiveShowPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#110E0D] text-[#F7F1E8]">
      {/* Desktop Sticky Studio Header (hidden on mobile in favor of Liquid Glass bottom dock) */}
      <ViewerHeader activeSection="live-show" variant="sticky-solid" />

      {/* Desktop full-bleed editorial backdrop (left-framed portrait of Morayo) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden lg:block"
      >
        <img
          src="/images/live-show-bg.webp"
          alt=""
          className="h-full w-[62%] object-cover object-[50%_18%]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(17,14,13,0.14) 0%, rgba(17,14,13,0.42) 34%, rgba(17,14,13,0.88) 54%, #110E0D 66%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(17,14,13,0.48) 0%, rgba(17,14,13,0) 24%, rgba(17,14,13,0.82) 100%)',
          }}
        />
        <div className="studio-grain absolute inset-0" />
      </div>

      {/* Rubber-Banded Scrollable Page Flow */}
      <RubberBandContainer className="relative z-10 flex flex-1 flex-col">
        {/* Mobile & Tablet Top Portrait Showcase */}
        <div className="relative h-[38dvh] min-h-[250px] max-h-[370px] w-full overflow-hidden lg:hidden">
          <img
            src="/images/live-show-bg.webp"
            alt="Morayo Afolabi-Brown hosting The Morayo Show live"
            className="h-full w-full object-cover object-[50%_14%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#110E0D] via-[#110E0D]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            className="studio-grain absolute inset-0"
          />
        </div>

        {/* Main Editorial Split Content */}
        <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 pb-28 sm:px-6 md:pb-12 lg:px-8 lg:py-10">
          <div className="grid w-full grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:items-center">
            {/* Desktop Editorial Left Caption over Morayo's Portrait */}
            <div className="hidden lg:col-span-5 lg:flex lg:min-h-[540px] lg:flex-col lg:justify-end lg:pb-4">
              <div className="max-w-sm">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E04E36]/45 bg-[#110E0D]/65 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F48A77] backdrop-blur-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#E04E36]" />
                  Mon–Thu · 11:00 AM WAT
                </span>
                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-4 text-3xl font-bold leading-tight text-[#F7F1E8] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]"
                >
                  Your voice, live on the studio floor.
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#E2D8CE] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                  Ask today&apos;s guest a direct question, celebrate a loved
                  one on air, or weigh in on the debate as it unfolds.
                </p>
              </div>
            </div>

            {/* Right Form Card */}
            <div className="-mt-12 w-full sm:mx-auto sm:max-w-lg lg:col-span-7 lg:mt-0 lg:ml-auto lg:max-w-xl">
              <div className="animate-studio-fade-up">
                <LiveShowTab />
              </div>

              <div className="mt-5 hidden items-center justify-between px-1 text-xs text-[#C7BCB0] md:flex">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 font-semibold transition hover:text-[#E3A93B]"
                >
                  <span aria-hidden="true">←</span> Back to Studio Home
                </Link>
                <Link
                  to="/browns-couch"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#E3A93B] transition hover:text-[#F0BC56]"
                >
                  Brown&apos;s Couch <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </main>
      </RubberBandContainer>

      {/* Apple Liquid Glass Mobile Bottom Menu */}
      <ViewerMobileNav activeSection="live-show" />
    </div>
  );
}
