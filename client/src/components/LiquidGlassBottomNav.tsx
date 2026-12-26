import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { CrossFadeIcon } from './CrossFadeIcon';

export interface LiquidNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  activeIcon: ReactNode;
  badge?: number;
}

interface LiquidGlassBottomNavProps {
  items: LiquidNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel?: string;
}

const DRAG_THRESHOLD_PX = 6;
const EDGE_RUBBER_MAX = 7;

export function LiquidGlassBottomNav({
  items,
  activeId,
  onSelect,
  ariaLabel = 'Mobile navigation',
}: LiquidGlassBottomNavProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [trackWidth, setTrackWidth] = useState(0);
  const [dragX, setDragX] = useState<number | null>(null);

  const dragMetaRef = useRef<{
    pointerId: number;
    startClientX: number;
    grabOffsetX: number;
    startedOnBubble: boolean;
    didDrag: boolean;
    lastClampedX: number;
  } | null>(null);

  // Keep slot measurements synced on orientation change or resize.
  useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setTrackWidth(entry.contentRect.width);
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const count = items.length;
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId)
  );
  const slotWidth = count > 0 && trackWidth > 0 ? trackWidth / count : 0;
  const maxBubbleX = Math.max(0, trackWidth - slotWidth);
  const restingX = activeIndex * slotWidth;
  const isDragging = dragX !== null;
  const bubbleX = isDragging ? dragX : restingX;

  // Which tab is currently centered under the moving glass lens (updates live mid-drag!).
  const focusedIndex =
    slotWidth > 0
      ? Math.max(0, Math.min(count - 1, Math.round(bubbleX / slotWidth)))
      : activeIndex;

  const clampWithEdgeResistance = (rawX: number): number => {
    if (rawX < 0) {
      return -EDGE_RUBBER_MAX * (1 - Math.exp(rawX / 40));
    }
    if (rawX > maxBubbleX) {
      return maxBubbleX + EDGE_RUBBER_MAX * (1 - Math.exp(-(rawX - maxBubbleX) / 40));
    }
    return rawX;
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const track = trackRef.current;
    if (!track || slotWidth <= 0) return;

    const rect = track.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const onActiveBubble =
      localX >= restingX && localX <= restingX + slotWidth;

    dragMetaRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      grabOffsetX: onActiveBubble ? localX - restingX : slotWidth / 2,
      startedOnBubble: onActiveBubble,
      didDrag: false,
      lastClampedX: restingX,
    };

    try {
      track.setPointerCapture(e.pointerId);
    } catch {
      // Fallback safely if pointer capture is unavailable
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    const track = trackRef.current;
    if (!meta || meta.pointerId !== e.pointerId || !track || slotWidth <= 0) {
      return;
    }

    const deltaX = Math.abs(e.clientX - meta.startClientX);
    if (!meta.didDrag && deltaX < DRAG_THRESHOLD_PX) {
      return;
    }

    meta.didDrag = true;
    const rect = track.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const rawBubbleX = localX - meta.grabOffsetX;
    const clampedHard = Math.max(0, Math.min(maxBubbleX, rawBubbleX));
    meta.lastClampedX = clampedHard;

    setDragX(clampWithEdgeResistance(rawBubbleX));
  };

  const finishInteraction = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const meta = dragMetaRef.current;
    const track = trackRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;

    dragMetaRef.current = null;
    if (track) {
      try {
        if (track.hasPointerCapture(e.pointerId)) {
          track.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }

    setDragX(null);

    if (cancelled || !track || slotWidth <= 0) return;

    if (meta.didDrag) {
      const targetIndex = Math.max(
        0,
        Math.min(count - 1, Math.round(meta.lastClampedX / slotWidth))
      );
      const target = items[targetIndex];
      if (target) {
        onSelect(target.id);
      }
      return;
    }

    // Standard tap selection
    const rect = track.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const tappedIndex = Math.max(
      0,
      Math.min(count - 1, Math.floor(localX / slotWidth))
    );
    const tapped = items[tappedIndex];
    if (tapped) {
      onSelect(tapped.id);
    }
  };

  const lensTransition = isDragging
    ? 'none'
    : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <div
      data-no-rubberband="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <nav
        aria-label={ariaLabel}
        className="liquid-glass-dock pointer-events-auto w-full max-w-[420px] rounded-full p-1.5 select-none"
      >
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishInteraction(e, false)}
          onPointerCancel={(e) => finishInteraction(e, true)}
          style={{ touchAction: 'none' }}
          className="relative grid h-[56px] w-full cursor-grab items-center active:cursor-grabbing"
          data-count={count}
        >
          {/* ============================================================
              LAYER 1: Base Dock Items (Crisp Light Ivory Over Dark Canvas)
             ============================================================ */}
          <div
            className="grid h-full w-full items-center"
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
          >
            {items.map((item, idx) => {
              const isCurrent = item.id === activeId;
              const isUnderLens = idx === focusedIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(item.id);
                    }
                  }}
                  className={`relative flex h-full w-full flex-col items-center justify-center gap-0.5 rounded-full px-1 text-center transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 ${
                    isUnderLens ? 'opacity-25' : 'text-[#F7F1E8]/82 opacity-100'
                  }`}
                >
                  <span className="relative inline-flex items-center justify-center">
                    <CrossFadeIcon
                      activeKey={isUnderLens ? 'active' : 'idle'}
                      items={[
                        { key: 'idle', icon: item.icon },
                        { key: 'active', icon: item.activeIcon },
                      ]}
                      className="h-5 w-5"
                    />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="absolute -top-1 -right-2.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-[#E3A93B] px-1 py-0.5 text-[9px] font-extrabold leading-none text-[#110E0D] tabular-nums">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </span>
                  <span className="max-w-full truncate text-[11px] font-semibold tracking-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ============================================================
              LAYER 2: Draggable Liquid Glass Lens + Optical Text Refraction
              A synchronized pure-white magnified mirror track lives INSIDE
              the clipped moving glass bubble, counter-translated by -bubbleX
              so letters passing under the curved glass bend & brighten live.
             ============================================================ */}
          <div
            aria-hidden="true"
            className="liquid-glass-lens pointer-events-none absolute inset-y-0 left-0 overflow-hidden rounded-full will-change-transform"
            style={
              slotWidth > 0
                ? {
                    width: `${slotWidth}px`,
                    transform: `translate3d(${bubbleX.toFixed(2)}px, 0, 0) scale(${
                      isDragging ? '1.05, 1.09' : '1, 1'
                    })`,
                    transition: lensTransition,
                  }
                : {
                    width: `${100 / count}%`,
                    transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
                  }
            }
          >
            {trackWidth > 0 && (
              <div
                className="grid h-full items-center will-change-transform"
                style={{
                  width: `${trackWidth}px`,
                  gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
                  transform: `translate3d(${(-bubbleX).toFixed(2)}px, 0, 0)`,
                  transition: lensTransition,
                }}
              >
                {items.map((item, idx) => {
                  const isFocused = idx === focusedIndex;
                  return (
                    <div
                      key={item.id}
                      className="flex h-full w-full flex-col items-center justify-center gap-0.5 px-1 text-center text-white"
                      style={{
                        transform: isDragging
                          ? 'scale(1.09, 1.06)'
                          : 'scale(1.06, 1.04)',
                        transition: 'transform 220ms ease-out',
                      }}
                    >
                      <span className="relative inline-flex items-center justify-center">
                        <CrossFadeIcon
                          activeKey={isFocused ? 'active' : 'idle'}
                          items={[
                            { key: 'idle', icon: item.icon },
                            { key: 'active', icon: item.activeIcon },
                          ]}
                          className="h-5 w-5"
                        />
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="absolute -top-1 -right-2.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-[#E3A93B] px-1 py-0.5 text-[9px] font-extrabold leading-none text-[#110E0D] tabular-nums">
                            {item.badge > 99 ? '99+' : item.badge}
                          </span>
                        )}
                      </span>
                      <span className="max-w-full truncate text-[11px] font-bold tracking-[0.01em] text-white">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}
