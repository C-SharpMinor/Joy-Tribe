import { createContext, useContext } from 'react';

export interface ViewerShellContextValue {
  setHideMobileDock: (hidden: boolean) => void;
  setActivePollCount: (count: number) => void;
  registerHomePollsHandler: (handler: (() => void) | null) => void;
}

export const ViewerShellContext = createContext<ViewerShellContextValue | null>(
  null
);

export function useViewerShell(): ViewerShellContextValue {
  const ctx = useContext(ViewerShellContext);
  if (!ctx) {
    throw new Error('useViewerShell must be used inside ViewerLayout.');
  }
  return ctx;
}
