import { API_BASE } from './api';
import type { Submission } from '../types/joyTribe';

interface AdminSseHandlers {
  onConnected: () => void;
  onDisconnected: () => void;
  onUnauthorized: () => void;
  onSubmissionCreated: (submission: Submission) => void;
  onSubmissionUpdated: (submission: Submission) => void;
  onSubmissionDeleted: (submissionId: string) => void;
}

const BASE_RECONNECT_MS = 1500;
const MAX_RECONNECT_MS = 30_000;
// Server sends `: ping` every 25s; if nothing arrives for 45s the socket silently stalled.
const HEARTBEAT_TIMEOUT_MS = 45_000;

export function connectAdminStream(
  token: string,
  handlers: AdminSseHandlers
): () => void {
  let closed = false;
  let controller: AbortController | null = null;
  let reconnectTimer: number | null = null;
  let watchdogTimer: number | null = null;
  let attempt = 0;

  const clearWatchdog = () => {
    if (watchdogTimer !== null) {
      window.clearTimeout(watchdogTimer);
      watchdogTimer = null;
    }
  };

  const resetWatchdog = () => {
    clearWatchdog();
    if (closed) return;
    watchdogTimer = window.setTimeout(() => {
      controller?.abort();
    }, HEARTBEAT_TIMEOUT_MS);
  };

  const clearReconnectTimer = () => {
    if (reconnectTimer !== null) {
      window.clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  };

  const scheduleReconnect = () => {
    if (closed) return;
    clearWatchdog();
    clearReconnectTimer();
    handlers.onDisconnected();

    // Exponential backoff with random jitter (AUDIT.md L3)
    const expDelay = Math.min(MAX_RECONNECT_MS, BASE_RECONNECT_MS * 2 ** attempt);
    const jitter = Math.floor(Math.random() * 600);
    attempt = Math.min(attempt + 1, 6);

    reconnectTimer = window.setTimeout(() => {
      reconnectTimer = null;
      void start();
    }, expDelay + jitter);
  };

  const dispatchFrame = (rawFrame: string) => {
    let eventName = 'message';
    const dataLines: string[] = [];

    for (const line of rawFrame.split(/\r?\n/)) {
      if (!line || line.startsWith(':')) continue; // Heartbeat comment or blank
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (eventName === 'connected') {
      attempt = 0;
      handlers.onConnected();
      return;
    }

    if (dataLines.length === 0) return;

    try {
      const raw = JSON.parse(dataLines.join('\n')) as Submission & { _id?: string };
      if (eventName === 'submission:created') {
        handlers.onSubmissionCreated(raw);
      } else if (eventName === 'submission:updated') {
        handlers.onSubmissionUpdated(raw);
      } else if (eventName === 'submission:deleted' && typeof raw._id === 'string') {
        handlers.onSubmissionDeleted(raw._id);
      }
    } catch {
      // Ignore malformed JSON frames
    }
  };

  const start = async () => {
    if (closed) return;
    clearReconnectTimer();
    controller = new AbortController();

    try {
      const res = await fetch(`${API_BASE}/api/admin/stream`, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
        },
        signal: controller.signal,
      });

      if (res.status === 401 || res.status === 403) {
        closed = true;
        clearWatchdog();
        handlers.onUnauthorized();
        return;
      }

      if (!res.ok || !res.body) {
        scheduleReconnect();
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      resetWatchdog();

      while (!closed) {
        const { done, value } = await reader.read();
        if (done) break;

        resetWatchdog();
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() ?? '';

        for (const frame of frames) {
          if (frame.trim()) {
            dispatchFrame(frame);
          }
        }
      }

      if (!closed) {
        scheduleReconnect();
      }
    } catch (err) {
      if (closed) return;
      if (err instanceof DOMException && err.name === 'AbortError') {
        // Watchdog-triggered abort should reconnect immediately; unmount sets closed = true first
        scheduleReconnect();
        return;
      }
      scheduleReconnect();
    }
  };

  const handleOnline = () => {
    if (closed) return;
    attempt = 0;
    if (reconnectTimer !== null) {
      clearReconnectTimer();
      void start();
    }
  };

  window.addEventListener('online', handleOnline);
  void start();

  return () => {
    closed = true;
    window.removeEventListener('online', handleOnline);
    clearWatchdog();
    clearReconnectTimer();
    controller?.abort();
  };
}