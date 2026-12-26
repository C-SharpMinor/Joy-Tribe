import { useCallback, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { ViewerShellContext } from '../context/viewerShellContext';
import { ViewerMobileNav } from './ViewerMobileNav';

/**
 * Persistent shell wrapping /, /live-show, and /browns-couch so the Apple Liquid Glass
 * mobile bottom menu stays mounted across route transitions and smoothly glides its
 * refracting glass bubble on taps as well as drags.
 */
export function ViewerLayout() {
  const location = useLocation();
  const [hideMobileDock, setHideMobileDock] = useState(false);
  const [activePollCount, setActivePollCount] = useState(0);
  const homePollsHandlerRef = useRef<(() => void) | null>(null);

  const registerHomePollsHandler = useCallback(
    (handler: (() => void) | null) => {
      homePollsHandlerRef.current = handler;
    },
    []
  );

  const handleSelectPollsOnHome = useCallback(() => {
    homePollsHandlerRef.current?.();
  }, []);

  const contextValue = useMemo(
    () => ({
      setHideMobileDock,
      setActivePollCount,
      registerHomePollsHandler,
    }),
    [registerHomePollsHandler]
  );

  const activeSection = location.pathname.startsWith('/live-show')
    ? 'live-show'
    : location.pathname.startsWith('/browns-couch')
      ? 'browns-couch'
      : 'home';

  return (
    <ViewerShellContext.Provider value={contextValue}>
      <Outlet />
      {!hideMobileDock && (
        <ViewerMobileNav
          activeSection={activeSection}
          activePollCount={activePollCount}
          onSelectPollsOnHome={handleSelectPollsOnHome}
        />
      )}
    </ViewerShellContext.Provider>
  );
}
