import { useCallback, useEffect, useRef, useState } from 'react';
import {
  API_BASE,
  ApiError,
  activateAdminPoll,
  closeAdminPoll,
  createAdminPoll,
  deleteAdminPoll,
  deleteAdminSubmission,
  fetchAdminPolls,
  fetchAdminSubmissions,
  isNetworkError,
  updateAdminSubmissionStatus,
} from '../lib/api';
import { connectAdminStream } from '../lib/adminSse';
import type {
  CreatePollPayload,
  ModerationStatus,
  Poll,
  Submission,
} from '../types/joyTribe';

const FLASH_DURATION_MS = 4000;
const FALLBACK_POLL_MS = 12_000;
const LOAD_NETWORK_ERROR =
  "We couldn't connect to the studio right now. Check your internet connection";
const ACTION_NETWORK_ERROR =
  "That didn't go through. Check your internet connection and retry";

function upsertSubmission(list: Submission[], item: Submission): Submission[] {
  const exists = list.some((existing) => existing._id === item._id);
  if (exists) {
    return list.map((existing) => (existing._id === item._id ? item : existing));
  }
  return [item, ...list];
}

function upsertPoll(list: Poll[], updated: Poll): Poll[] {
  const exists = list.some((poll) => poll._id === updated._id);
  if (exists) {
    return list.map((poll) => (poll._id === updated._id ? updated : poll));
  }
  return [updated, ...list];
}

export function useAdminLiveDesk(token: string, onUnauthorized: () => void) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isStreamLive, setIsStreamLive] = useState(false);
  const [busySubmissionIds, setBusySubmissionIds] = useState<string[]>([]);
  const [busyPollId, setBusyPollId] = useState<string | null>(null);
  const [highlightedApprovedIds, setHighlightedApprovedIds] = useState<string[]>(
    []
  );

  const hasConnectedAdminOnce = useRef(false);
  const flashTimers = useRef<Map<string, number>>(new Map());
  const onUnauthorizedRef = useRef(onUnauthorized);

  useEffect(() => {
    onUnauthorizedRef.current = onUnauthorized;
  }, [onUnauthorized]);

  const flashApprovedCard = useCallback((id: string) => {
    const existingTimer = flashTimers.current.get(id);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
    }

    setHighlightedApprovedIds((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );

    const timer = window.setTimeout(() => {
      flashTimers.current.delete(id);
      setHighlightedApprovedIds((prev) => prev.filter((item) => item !== id));
    }, FLASH_DURATION_MS);

    flashTimers.current.set(id, timer);
  }, []);

  const syncAll = useCallback(async () => {
    try {
      const [fetchedSubmissions, fetchedPolls] = await Promise.all([
        fetchAdminSubmissions(token),
        fetchAdminPolls(token),
      ]);
      setSubmissions(fetchedSubmissions);
      setPolls(fetchedPolls);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        onUnauthorizedRef.current();
        return;
      }
      setError(
        isNetworkError(err)
          ? LOAD_NETWORK_ERROR
          : err instanceof Error
            ? err.message
            : LOAD_NETWORK_ERROR
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    const timers = flashTimers.current;

    void Promise.all([fetchAdminSubmissions(token), fetchAdminPolls(token)])
      .then(([fetchedSubmissions, fetchedPolls]) => {
        if (!active) return;
        setSubmissions(fetchedSubmissions);
        setPolls(fetchedPolls);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          onUnauthorizedRef.current();
          return;
        }
        setError(
          isNetworkError(err)
            ? LOAD_NETWORK_ERROR
            : err instanceof Error
              ? err.message
              : LOAD_NETWORK_ERROR
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    // 1. Protected admin SSE stream (incoming queue + moderation updates)
    const disconnectAdmin = connectAdminStream(token, {
      onConnected: () => {
        if (!active) return;
        setIsStreamLive(true);
        if (hasConnectedAdminOnce.current) {
          void syncAll();
        }
        hasConnectedAdminOnce.current = true;
      },
      onDisconnected: () => {
        if (active) setIsStreamLive(false);
      },
      onUnauthorized: () => {
        if (active) onUnauthorizedRef.current();
      },
      onSubmissionCreated: (submission) => {
        if (!active) return;
        setSubmissions((prev) => upsertSubmission(prev, submission));
      },
      onSubmissionUpdated: (updated) => {
        if (!active) return;
        setSubmissions((prev) => upsertSubmission(prev, updated));
        if (updated.status === 'approved') {
          flashApprovedCard(updated._id);
        }
      },
      onSubmissionDeleted: (deletedId) => {
        if (!active) return;
        setSubmissions((prev) => prev.filter((item) => item._id !== deletedId));
      },
    });

    // 2. Public SSE stream so live vote counts and poll status changes stay in sync
    const pollSource = new EventSource(`${API_BASE}/api/stream`);

    const onPollActivated = (event: MessageEvent<string>) => {
      if (!active) return;
      try {
        const activated = JSON.parse(event.data) as Poll;
        setPolls((prev) => upsertPoll(prev, { ...activated, isActive: true }));
      } catch {
        // Ignore malformed frames
      }
    };

    const onPollUpdated = (event: MessageEvent<string>) => {
      if (!active) return;
      try {
        const updated = JSON.parse(event.data) as Poll;
        setPolls((prev) => upsertPoll(prev, updated));
      } catch {
        // Ignore malformed frames
      }
    };

    const onPollClosed = (event: MessageEvent<string>) => {
      if (!active) return;
      try {
        const closed = JSON.parse(event.data) as Poll;
        setPolls((prev) => upsertPoll(prev, { ...closed, isActive: false }));
      } catch {
        // Ignore malformed frames
      }
    };

    const onPollDeleted = (event: MessageEvent<string>) => {
      if (!active) return;
      try {
        const deleted = JSON.parse(event.data) as { _id: string };
        setPolls((prev) => prev.filter((poll) => poll._id !== deleted._id));
      } catch {
        // Ignore malformed frames
      }
    };

    pollSource.addEventListener('poll:activated', onPollActivated as EventListener);
    pollSource.addEventListener('poll:updated', onPollUpdated as EventListener);
    pollSource.addEventListener('poll:closed', onPollClosed as EventListener);
    pollSource.addEventListener('poll:deleted', onPollDeleted as EventListener);

    const handleVisibilityOrOnline = () => {
      if (!active || document.visibilityState === 'hidden') return;
      void syncAll();
    };

    window.addEventListener('online', handleVisibilityOrOnline);
    document.addEventListener('visibilitychange', handleVisibilityOrOnline);

    return () => {
      active = false;
      window.removeEventListener('online', handleVisibilityOrOnline);
      document.removeEventListener('visibilitychange', handleVisibilityOrOnline);
      disconnectAdmin();
      pollSource.close();
      for (const timerId of timers.values()) {
        window.clearTimeout(timerId);
      }
      timers.clear();
    };
  }, [token, syncAll, flashApprovedCard]);

  // Safety fallback poll strictly while the admin SSE stream is disconnected.
  useEffect(() => {
    if (isStreamLive) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'hidden') {
        void syncAll();
      }
    }, FALLBACK_POLL_MS);

    return () => window.clearInterval(interval);
  }, [isStreamLive, syncAll]);

  const handleAuthError = useCallback((err: unknown): never => {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      onUnauthorizedRef.current();
    }
    throw err;
  }, []);

  const moderateSubmission = useCallback(
    async (submissionId: string, status: ModerationStatus) => {
      setBusySubmissionIds((prev) => [...prev, submissionId]);
      setError(null);
      try {
        const updated = await updateAdminSubmissionStatus(
          token,
          submissionId,
          status
        );
        setSubmissions((prev) => upsertSubmission(prev, updated));
        if (updated.status === 'approved') {
          flashApprovedCard(updated._id);
        }
      } catch (err) {
        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          onUnauthorizedRef.current();
          return;
        }
        setError(
          isNetworkError(err)
            ? ACTION_NETWORK_ERROR
            : err instanceof Error
              ? err.message
              : ACTION_NETWORK_ERROR
        );
      } finally {
        setBusySubmissionIds((prev) => prev.filter((id) => id !== submissionId));
      }
    },
    [token, flashApprovedCard]
  );

  const deleteSubmission = useCallback(
    async (submissionId: string) => {
      setBusySubmissionIds((prev) => [...prev, submissionId]);
      setError(null);
      try {
        await deleteAdminSubmission(token, submissionId);
        setSubmissions((prev) =>
          prev.filter((item) => item._id !== submissionId)
        );
      } catch (err) {
        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          onUnauthorizedRef.current();
          return;
        }
        setError(
          isNetworkError(err)
            ? ACTION_NETWORK_ERROR
            : err instanceof Error
              ? err.message
              : ACTION_NETWORK_ERROR
        );
      } finally {
        setBusySubmissionIds((prev) => prev.filter((id) => id !== submissionId));
      }
    },
    [token]
  );

  const createPoll = useCallback(
    async (payload: CreatePollPayload) => {
      try {
        const created = await createAdminPoll(token, payload);
        setPolls((prev) => upsertPoll(prev, created));
        return created;
      } catch (err) {
        return handleAuthError(err);
      }
    },
    [token, handleAuthError]
  );

  const activatePoll = useCallback(
    async (pollId: string) => {
      setBusyPollId(pollId);
      setError(null);
      try {
        const activated = await activateAdminPoll(token, pollId);
        setPolls((prev) => upsertPoll(prev, { ...activated, isActive: true }));
      } catch (err) {
        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          onUnauthorizedRef.current();
          return;
        }
        setError(
          isNetworkError(err)
            ? ACTION_NETWORK_ERROR
            : err instanceof Error
              ? err.message
              : ACTION_NETWORK_ERROR
        );
      } finally {
        setBusyPollId(null);
      }
    },
    [token]
  );

  const closePoll = useCallback(
    async (pollId: string) => {
      setBusyPollId(pollId);
      setError(null);
      try {
        const closed = await closeAdminPoll(token, pollId);
        setPolls((prev) => upsertPoll(prev, closed));
      } catch (err) {
        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          onUnauthorizedRef.current();
          return;
        }
        setError(
          isNetworkError(err)
            ? ACTION_NETWORK_ERROR
            : err instanceof Error
              ? err.message
              : ACTION_NETWORK_ERROR
        );
      } finally {
        setBusyPollId(null);
      }
    },
    [token]
  );

  const deletePoll = useCallback(
    async (pollId: string) => {
      setBusyPollId(pollId);
      setError(null);
      try {
        await deleteAdminPoll(token, pollId);
        setPolls((prev) => prev.filter((poll) => poll._id !== pollId));
      } catch (err) {
        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          onUnauthorizedRef.current();
          return;
        }
        setError(
          isNetworkError(err)
            ? ACTION_NETWORK_ERROR
            : err instanceof Error
              ? err.message
              : ACTION_NETWORK_ERROR
        );
      } finally {
        setBusyPollId(null);
      }
    },
    [token]
  );

  const pendingSubmissions = submissions.filter((s) => s.status === 'pending');
  const approvedSubmissions = submissions.filter((s) => s.status === 'approved');
  const readSubmissions = submissions.filter((s) => s.status === 'read');

  return {
    submissions,
    pendingSubmissions,
    approvedSubmissions,
    readSubmissions,
    polls,
    loading,
    error,
    isStreamLive,
    busySubmissionIds,
    busyPollId,
    highlightedApprovedIds,
    moderateSubmission,
    deleteSubmission,
    createPoll,
    activatePoll,
    closePoll,
    deletePoll,
    reload: syncAll,
  };
}

export type AdminDeskState = ReturnType<typeof useAdminLiveDesk>;