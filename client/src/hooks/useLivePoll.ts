import { useCallback, useEffect, useRef, useState } from 'react';
import { API_BASE, fetchActivePolls, isNetworkError } from '../lib/api';
import type { Poll } from '../types/joyTribe';

const POLLS_NETWORK_ERROR =
  "We couldn't connect to the studio right now. Check your internet connection";

interface UseLivePollResult {
  polls: Poll[];
  loading: boolean;
  error: string | null;
  isLiveConnected: boolean;
  applyPollUpdate: (updated: Poll) => void;
  reload: () => Promise<void>;
}

function upsertPoll(list: Poll[], incoming: Poll): Poll[] {
  const exists = list.some((p) => p._id === incoming._id);
  if (exists) {
    return list.map((p) => (p._id === incoming._id ? incoming : p));
  }
  return [incoming, ...list];
}

function formatLoadError(err: unknown): string {
  if (isNetworkError(err)) {
    return POLLS_NETWORK_ERROR;
  }
  return err instanceof Error ? err.message : POLLS_NETWORK_ERROR;
}

export function useLivePoll(): UseLivePollResult {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const hasConnectedOnce = useRef(false);

  const loadActivePolls = useCallback(async () => {
    try {
      const activePolls = await fetchActivePolls();
      setPolls(activePolls);
      setError(null);
    } catch (err) {
      setError(formatLoadError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    void fetchActivePolls()
      .then((data) => {
        if (!active) return;
        setPolls(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(formatLoadError(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const source = new EventSource(`${API_BASE}/api/stream`);

    const onConnected = () => {
      if (!active) return;
      setIsLiveConnected(true);
      if (hasConnectedOnce.current) {
        void loadActivePolls();
      }
      hasConnectedOnce.current = true;
    };

    const onPollActivated = (event: MessageEvent<string>) => {
      if (!active) return;
      try {
        const nextPoll = JSON.parse(event.data) as Poll;
        setPolls((prev) => upsertPoll(prev, { ...nextPoll, isActive: true }));
        setError(null);
      } catch {
        // Ignore malformed frames
      }
    };

    const onPollUpdated = (event: MessageEvent<string>) => {
      if (!active) return;
      try {
        const updated = JSON.parse(event.data) as Poll;
        if (updated.isActive) {
          setPolls((prev) => upsertPoll(prev, updated));
        }
      } catch {
        // Ignore malformed frames
      }
    };

    const onPollClosed = (event: MessageEvent<string>) => {
      if (!active) return;
      try {
        const closed = JSON.parse(event.data) as Poll;
        setPolls((prev) => prev.filter((p) => p._id !== closed._id));
      } catch {
        // Ignore malformed frames
      }
    };

    source.addEventListener('connected', onConnected);
    source.addEventListener('poll:activated', onPollActivated as EventListener);
    source.addEventListener('poll:updated', onPollUpdated as EventListener);
    source.addEventListener('poll:closed', onPollClosed as EventListener);
    source.onerror = () => {
      if (active) setIsLiveConnected(false);
    };

    return () => {
      active = false;
      source.close();
    };
  }, [loadActivePolls]);

  const applyPollUpdate = useCallback((updated: Poll) => {
    setPolls((prev) => upsertPoll(prev, updated));
  }, []);

  return {
    polls,
    loading,
    error,
    isLiveConnected,
    applyPollUpdate,
    reload: loadActivePolls,
  };
}