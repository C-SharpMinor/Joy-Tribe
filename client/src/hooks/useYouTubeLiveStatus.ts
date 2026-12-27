import { useEffect, useState } from 'react';
import { fetchLiveStatus } from '../lib/api';

const POLL_INTERVAL_MS = 90_000;
const CLIENT_CACHE_TTL_MS = 30_000;

interface CachedLiveStatus {
  isLive: boolean;
  fetchedAt: number;
}

let cachedLiveStatus: CachedLiveStatus | null = null;

function readFreshCache(): CachedLiveStatus | null {
  if (
    cachedLiveStatus !== null &&
    Date.now() - cachedLiveStatus.fetchedAt < CLIENT_CACHE_TTL_MS
  ) {
    return cachedLiveStatus;
  }
  return null;
}

/**
 * Polls GET /api/live-status (server-cached 60s) with a short client cache so
 * navigating between / and /live-show displays the current broadcast state immediately.
 */
export function useYouTubeLiveStatus() {
  const [state, setState] = useState<{ isLive: boolean; loading: boolean }>(
    () => {
      const fresh = readFreshCache();
      return {
        isLive: fresh?.isLive ?? false,
        loading: fresh === null,
      };
    }
  );

  useEffect(() => {
    let active = true;

    const refresh = () => {
      void fetchLiveStatus()
        .then((status) => {
          cachedLiveStatus = {
            isLive: status.isLive,
            fetchedAt: Date.now(),
          };
          if (active) {
            setState({ isLive: status.isLive, loading: false });
          }
        })
        .catch(() => {
          if (active) {
            setState({ isLive: false, loading: false });
          }
        });
    };

    if (readFreshCache() === null) {
      refresh();
    }

    const interval = window.setInterval(refresh, POLL_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return state;
}
