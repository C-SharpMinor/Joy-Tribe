import { API_BASE } from './api';
import type { Submission } from '../types/joyTribe';

interface AdminSseHandlers {
  onConnected: () => void;
  onDisconnected: () => void;
  onUnauthorized: () => void;
  onSubmissionCreated: (submission: Submission) => void;
  onSubmissionUpdated: (submission: Submission) => void;
}

const RECONNECT_DELAY_MS = 2500;

export function connectAdminStream(
  token: string,
  handlers: AdminSseHandlers
): () => void {
  let closed = false;
  let controller: AbortController | null = null;
  let reconnectTimer: number | null = null;

  const scheduleReconnect = () => {
    if (closed) return;
    handlers.onDisconnected();
    reconnectTimer = window.setTimeout(() => {
      void start();
    }, RECONNECT_DELAY_MS);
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
      handlers.onConnected();
      return;
    }

    if (dataLines.length === 0) return;

    try {
      const payload = JSON.parse(dataLines.join('\n')) as Submission;
      if (eventName === 'submission:created') {
        handlers.onSubmissionCreated(payload);
      } else if (eventName === 'submission:updated') {
        handlers.onSubmissionUpdated(payload);
      }
    } catch {
      // Ignore malformed JSON frames
    }
  };

  const start = async () => {
    if (closed) return;
    controller = new AbortController();

    try {
      const res = await fetch(`${API_BASE}/api/admin/stream`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
        },
        signal: controller.signal,
      });

      if (res.status === 401 || res.status === 403) {
        closed = true;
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

      while (!closed) {
        const { done, value } = await reader.read();
        if (done) break;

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
      if (err instanceof DOMException && err.name === 'AbortError') return;
      scheduleReconnect();
    }
  };

  void start();

  return () => {
    closed = true;
    if (reconnectTimer !== null) {
      window.clearTimeout(reconnectTimer);
    }
    controller?.abort();
  };
}