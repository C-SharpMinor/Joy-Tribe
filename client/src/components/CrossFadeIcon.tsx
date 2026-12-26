import type { ReactNode } from 'react';

export interface CrossFadeIconItem {
  key: string;
  icon: ReactNode;
}

interface CrossFadeIconProps {
  /** Key of the currently active icon to display cleanly; all others blur-fade out smoothly. */
  activeKey: string;
  items: CrossFadeIconItem[];
  className?: string;
}

/**
 * Design-system standard for all interactive icon state changes (see DESIGN.md §8.3).
 * Overlays states in a single CSS grid cell so transitions smoothly cross-fade with a
 * subtle Gaussian blur and scale shift without layout shift or animation race conditions.
 */
export function CrossFadeIcon({
  activeKey,
  items,
  className = '',
}: CrossFadeIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-grid place-items-center ${className}`}
    >
      {items.map((item) => {
        const isActive = item.key === activeKey;
        return (
          <span
            key={item.key}
            className={`col-start-1 row-start-1 inline-flex items-center justify-center transition-[opacity,filter,transform] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity motion-reduce:blur-none motion-reduce:scale-100 ${
              isActive
                ? 'opacity-100 blur-0 scale-100'
                : 'pointer-events-none opacity-0 blur-[4px] scale-[0.84]'
            }`}
          >
            {item.icon}
          </span>
        );
      })}
    </span>
  );
}
