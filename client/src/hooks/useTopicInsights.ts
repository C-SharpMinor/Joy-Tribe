import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, fetchTopicsSummary } from '../lib/api';
import { connectAdminStream } from '../lib/adminSse';
import type { Submission, TopicCategorySummary } from '../types/joyTribe';

function isTopicSubmission(submission: Submission): boolean {
  return (
    submission.type === 'topic_idea' || submission.type === 'browns_couch'
  );
}

export function useTopicInsights(token: string, onUnauthorized: () => void) {
  const [categories, setCategories] = useState<TopicCategorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isStreamLive, setIsStreamLive] = useState(false);

  const hasConnectedOnce = useRef(false);
  const onUnauthorizedRef = useRef(onUnauthorized);

  useEffect(() => {
    onUnauthorizedRef.current = onUnauthorized;
  }, [onUnauthorized]);

  const loadSummary = useCallback(async () => {
    try {
      const summary = await fetchTopicsSummary(token);
      setCategories(summary);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        onUnauthorizedRef.current();
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load topic insights.'
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;

    void fetchTopicsSummary(token)
      .then((summary) => {
        if (!active) return;
        setCategories(summary);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          onUnauthorizedRef.current();
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load topic insights.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const disconnect = connectAdminStream(token, {
      onConnected: () => {
        if (!active) return;
        setIsStreamLive(true);
        if (hasConnectedOnce.current) {
          void loadSummary();
        }
        hasConnectedOnce.current = true;
      },
      onDisconnected: () => {
        if (active) setIsStreamLive(false);
      },
      onUnauthorized: () => {
        if (active) onUnauthorizedRef.current();
      },
      onSubmissionCreated: (submission) => {
        if (!active || !isTopicSubmission(submission)) return;
        void loadSummary();
      },
      onSubmissionUpdated: (submission) => {
        if (!active || !isTopicSubmission(submission)) return;
        void loadSummary();
      },
    });

    return () => {
      active = false;
      disconnect();
    };
  }, [token, loadSummary]);

  const totalCount = categories.reduce((sum, item) => sum + item.count, 0);

  return {
    categories,
    totalCount,
    loading,
    error,
    isStreamLive,
    reload: loadSummary,
  };
}