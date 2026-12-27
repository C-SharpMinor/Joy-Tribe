import { useEffect } from 'react';
import { Link } from 'react-router';
import { LiveShowTab } from '../components/LiveShowTab';
import { RubberBandContainer } from '../components/RubberBandContainer';
import { ViewerHeader } from '../components/ViewerHeader';
import { useYouTubeLiveStatus } from '../hooks/useYouTubeLiveStatus';

export function LiveShowPage() {
  const { isLive, loading } = useYouTubeLiveStatus();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#110E0D] text-[#F7F1E8]">
      {/* Desktop Sticky Studio Header (hidden on mobile; persistent Liquid Glass bottom dock lives in ViewerLayout) */}
      <ViewerHeader activeSection="live-show" variant="sticky-solid" />

      {/* ============================================================
          FIXED BACKDROP LAYER (OUTSIDE RubberBandContainer!)
          Keeps Morayo anchored cleanly with zero black edge gap on pull,
          matching the lighter, clearly visible opacity of Brown's Couch.
         ============================================================ */}
      {/* Mobile & Tablet Fixed Portrait Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden lg:hidden"
      >
        <img
          src="/images/live-show-bg.webp"
          alt=""
          className="h-full w-full object-cover object-[50%_14%] brightness-[0.82]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(17,14,13,0.34) 0%, rgba(17,14,13,0.22) 45%, rgba(17,14,13,0.5) 100%)',
          }}
        />
        <div className="studio-grain absolute inset-0" />
      </div>

      {/* Desktop Fixed Full-Bleed Editorial Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden lg:block"
      >
        <img
          src="/images/live-show-bg.webp"
          alt=""
          className="h-full w-[64%] object-cover object-[50%_18%] brightness-[1]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(17,14,13,0.12) 0%, rgba(17,14,13,0.28) 38%, rgba(17,14,13,0.78) 58%, #110E0D 70%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(17,14,13,0.32) 0%, rgba(17,14,13,0.08) 30%, rgba(17,14,13,0.58) 100%)',
          }}
        />
        <div className="studio-grain absolute inset-0" />
      </div>

      {/* Rubber-Banded Scrollable Flow (background stays fixed behind it) */}
      <RubberBandContainer className="relative z-10 flex flex-1 flex-col">
        <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 pt-10 pb-28 sm:px-6 sm:pt-12 sm:pb-12 lg:px-8 lg:py-10">
          {loading ? (
            <div className="mx-auto w-full max-w-lg">
              <div className="rounded-3xl border border-[#F7F1E8]/14 bg-[#110E0D]/68 p-8 text-center backdrop-blur-xl sm:p-10">
                <div className="mx-auto h-7 w-56 animate-pulse rounded-lg bg-[#F7F1E8]/12" />
                <div className="mx-auto mt-4 h-4 w-4/5 animate-pulse rounded-lg bg-[#F7F1E8]/8" />
                <div className="mx-auto mt-2 h-4 w-3/5 animate-pulse rounded-lg bg-[#F7F1E8]/8" />
              </div>
            </div>
          ) : !isLive ? (
            /* Off-Air View: Hides form & side copy, shows clean offline notice */
            <div className="mx-auto w-full max-w-lg">
              <div className="animate-studio-fade-up rounded-3xl border border-[#F7F1E8]/14 bg-[#110E0D]/72 px-6 py-10 text-center backdrop-blur-xl sm:px-10 sm:py-12 lg:studio-glass-strong lg:shadow-[0_28px_72px_rgba(0,0,0,0.58)]">
                <h1
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-3xl font-bold leading-tight tracking-[-0.02em] text-[#F7F1E8] sm:text-4xl"
                >
                  We&apos;re not live right now.
                </h1>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#E4DAD0] sm:text-[15px]">
                  When The Morayo Show is live, you can send the guest a
                  question, give a hot take, or send a shoutout and we&apos;d
                  see it.
                </p>
              </div>

              <div className="mt-5 hidden items-center justify-between px-1 text-xs text-[#C7BCB0] sm:flex">
                <Link
                  to="/"
                  className="inline-flex items-center font-semibold transition hover:text-[#E3A93B]"
                >
                  Back to Studio Home
                </Link>
                <Link
                  to="/browns-couch"
                  className="inline-flex items-center font-semibold text-[#E3A93B] transition hover:text-[#F0BC56]"
                >
                  Request A Topic
                </Link>
              </div>
            </div>
          ) : (
            /* On-Air View: Editorial left caption + Live Show submission form */
            <div className="grid w-full grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:items-center">
              {/* Desktop Editorial Left Caption over Morayo's Portrait */}
              <div className="hidden lg:col-span-5 lg:flex lg:min-h-[540px] lg:flex-col lg:pb-4">
                <div className="max-w-sm">
                  <p
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-3xl font-bold leading-tight text-[#F7F1E8] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]"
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
              <div className="w-full sm:mx-auto sm:max-w-lg lg:col-span-7 lg:ml-auto lg:max-w-xl">
                <div className="animate-studio-fade-up">
                  <LiveShowTab />
                </div>

                <div className="mt-5 hidden items-center justify-between px-1 text-xs text-[#C7BCB0] sm:flex">
                  <Link
                    to="/"
                    className="inline-flex items-center font-semibold transition hover:text-[#E3A93B]"
                  >
                    Back to Studio Home
                  </Link>
                  <Link
                    to="/browns-couch"
                    className="inline-flex items-center font-semibold text-[#E3A93B] transition hover:text-[#F0BC56]"
                  >
                    Request A Topic
                  </Link>
                </div>
              </div>
            </div>
          )}
        </main>
      </RubberBandContainer>
    </div>
  );
}
