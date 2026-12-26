import { useEffect, useRef, type ReactNode } from 'react';

interface RubberBandContainerProps {
  children: ReactNode;
  className?: string;
}

const MAX_TOUCH_PULL = 68;
const MAX_WHEEL_PULL = 48;
const SNAP_TRANSITION = 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)';

function isInsideExcludedTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      '[data-no-rubberband="true"], input, textarea, select, [contenteditable="true"]'
    )
  );
}

function getScrollBoundaries() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  return {
    atTop: scrollTop <= 1,
    atBottom: scrollTop >= maxScroll - 2,
  };
}

/**
 * Provides smooth exponential rubber-band edge overscroll on both touch devices
 * and desktop wheel/trackpads across Viewer and Admin pages.
 *
 * Important: Keep `position: fixed` overlays (bottom dock, modals, splash) as
 * siblings OUTSIDE this container so GPU transforms never shift fixed anchoring.
 */
export function RubberBandContainer({
  children,
  className = '',
}: RubberBandContainerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let activeTouch = false;
    let startY = 0;
    let currentOffset = 0;
    let wheelAccum = 0;
    let wheelResetTimer: number | null = null;
    let clearTransformTimer: number | null = null;

    const clearTimers = () => {
      if (wheelResetTimer !== null) {
        window.clearTimeout(wheelResetTimer);
        wheelResetTimer = null;
      }
      if (clearTransformTimer !== null) {
        window.clearTimeout(clearTransformTimer);
        clearTransformTimer = null;
      }
    };

    const applyOffset = (offset: number) => {
      currentOffset = offset;
      el.style.transition = 'none';
      el.style.willChange = 'transform';
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };

    const springBack = () => {
      if (Math.abs(currentOffset) < 0.25) {
        currentOffset = 0;
        el.style.transition = '';
        el.style.transform = '';
        el.style.willChange = '';
        return;
      }
      currentOffset = 0;
      wheelAccum = 0;
      el.style.transition = SNAP_TRANSITION;
      el.style.transform = 'translate3d(0, 0, 0)';

      if (clearTransformTimer !== null) {
        window.clearTimeout(clearTransformTimer);
      }
      clearTransformTimer = window.setTimeout(() => {
        el.style.transition = '';
        el.style.transform = '';
        el.style.willChange = '';
        clearTransformTimer = null;
      }, 480);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || isInsideExcludedTarget(e.target)) {
        activeTouch = false;
        return;
      }
      clearTimers();
      activeTouch = true;
      startY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!activeTouch || e.touches.length !== 1) return;

      const deltaY = e.touches[0].clientY - startY;
      const { atTop, atBottom } = getScrollBoundaries();

      if (atTop && deltaY > 0) {
        const pull = MAX_TOUCH_PULL * (1 - Math.exp(-deltaY / 185));
        applyOffset(pull);
        if (deltaY > 6 && e.cancelable) {
          e.preventDefault();
        }
      } else if (atBottom && deltaY < 0) {
        const pull =
          -MAX_TOUCH_PULL * (1 - Math.exp(-Math.abs(deltaY) / 185));
        applyOffset(pull);
        if (Math.abs(deltaY) > 6 && e.cancelable) {
          e.preventDefault();
        }
      } else if (currentOffset !== 0) {
        // User reversed direction back into scrollable area.
        startY = e.touches[0].clientY;
        applyOffset(0);
      }
    };

    const onTouchEnd = () => {
      if (!activeTouch) return;
      activeTouch = false;
      springBack();
    };

    const onWheel = (e: WheelEvent) => {
      if (activeTouch || isInsideExcludedTarget(e.target)) return;
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;

      const { atTop, atBottom } = getScrollBoundaries();
      const pushingTop = atTop && e.deltaY < 0;
      const pushingBottom = atBottom && e.deltaY > 0;

      if (!pushingTop && !pushingBottom) {
        if (currentOffset !== 0) {
          springBack();
        }
        return;
      }

      if (clearTransformTimer !== null) {
        window.clearTimeout(clearTransformTimer);
        clearTransformTimer = null;
      }

      // Accumulate raw wheel impulse and dampen exponentially.
      wheelAccum = Math.max(-280, Math.min(280, wheelAccum - e.deltaY * 0.65));
      const sign = Math.sign(wheelAccum);
      const dampened =
        sign * MAX_WHEEL_PULL * (1 - Math.exp(-Math.abs(wheelAccum) / 155));

      applyOffset(dampened);

      if (wheelResetTimer !== null) {
        window.clearTimeout(wheelResetTimer);
      }
      wheelResetTimer = window.setTimeout(() => {
        wheelResetTimer = null;
        springBack();
      }, 115);
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      clearTimers();
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('wheel', onWheel);
      el.style.transition = '';
      el.style.transform = '';
      el.style.willChange = '';
    };
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
