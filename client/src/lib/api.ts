import type {
    ApiErrorResponse,
    ApiSuccess,
    CreatePollPayload,
    CreateSubmissionPayload,
    ModerationStatus,
    Poll,
    Submission,
    SubmissionStatus,
    TopicCategorySummary
  } from '../types/joyTribe';
  
  export const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
  
  export class ApiError extends Error {
    readonly status: number;
  
    constructor(message: string, status: number) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
    }
  }
  
  async function request<T>(
    path: string,
    init?: RequestInit,
    token?: string
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
  
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        ...headers,
        ...(init?.headers as Record<string, string> | undefined),
      },
    });
  
    const body = (await res.json().catch(() => null)) as
      | ApiSuccess<T>
      | ApiErrorResponse
      | null;
  
    if (!res.ok || !body || !body.success) {
      const message =
        body && 'message' in body && body.message
          ? body.message
          : `Request failed (${res.status})`;
      throw new ApiError(message, res.status);
    }
  
    return body.data;
  }

  export function isNetworkError(err: unknown): boolean {
    if (err instanceof ApiError) {
      return err.status === 502 || err.status === 503 || err.status === 504;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return true;
    }
    if (err instanceof TypeError) {
      return true;
    }
    if (err instanceof Error) {
      const msg = err.message.toLowerCase();
      return (
        msg.includes('failed to fetch') ||
        msg.includes('networkerror') ||
        msg.includes('network request failed') ||
        msg.includes('load failed') ||
        msg.includes('offline')
      );
    }
    return false;
  }
  
  // --- Public Viewer Endpoints ---

  export interface LiveStatusResponse {
    isLive: boolean;
    checkedAt: string;
  }

  export function fetchLiveStatus(): Promise<LiveStatusResponse> {
    return request<LiveStatusResponse>('/api/live-status');
  }
  
  export function fetchActivePolls(): Promise<Poll[]> {
    return request<Poll[]>('/api/polls/active');
  }
  
  export function castPollVote(pollId: string, optionId: string): Promise<Poll> {
    return request<Poll>(`/api/polls/${pollId}/vote`, {
      method: 'POST',
      body: JSON.stringify({ optionId }),
    });
  }
  
  export function createSubmission(
    payload: CreateSubmissionPayload
  ): Promise<Submission> {
    return request<Submission>('/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
  
  // --- Admin Auth & Moderation Endpoints ---
  
  export async function loginAdmin(password: string): Promise<string> {
    const res = await fetch(`${API_BASE}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
  
    const body = (await res.json().catch(() => null)) as
      | { success: true; token: string }
      | ApiErrorResponse
      | null;
  
    if (!res.ok || !body || !body.success || !('token' in body) || !body.token) {
      const message =
        body && 'message' in body && body.message
          ? body.message
          : `Login failed (${res.status})`;
      throw new ApiError(message, res.status);
    }
  
    return body.token;
  }

  export async function changeAdminPassword(
    token: string,
    currentPassword: string,
    newPassword: string
  ): Promise<string> {
    const res = await fetch(`${API_BASE}/api/admin/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  
    const body = (await res.json().catch(() => null)) as
      | { success: true; message?: string }
      | ApiErrorResponse
      | null;
  
    if (!res.ok || !body || !body.success) {
      const message =
        body && 'message' in body && body.message
          ? body.message
          : `Password update failed (${res.status})`;
      throw new ApiError(message, res.status);
    }
  
    return body.message ?? 'Password updated successfully.';
  }
  
  export function fetchAdminSubmissions(
    token: string,
    status?: SubmissionStatus
  ): Promise<Submission[]> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return request<Submission[]>(`/api/admin/submissions${query}`, undefined, token);
  }
  
  export function updateAdminSubmissionStatus(
    token: string,
    submissionId: string,
    status: ModerationStatus
  ): Promise<Submission> {
    return request<Submission>(
      `/api/admin/submissions/${submissionId}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      token
    );
  }

  export function deleteAdminSubmission(
    token: string,
    submissionId: string
  ): Promise<Submission> {
    return request<Submission>(
      `/api/admin/submissions/${submissionId}`,
      { method: 'DELETE' },
      token
    );
  }
  
  export function fetchAdminPolls(token: string): Promise<Poll[]> {
    return request<Poll[]>('/api/admin/polls', undefined, token);
  }
  
  export function createAdminPoll(
    token: string,
    payload: CreatePollPayload
  ): Promise<Poll> {
    return request<Poll>(
      '/api/admin/polls',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    );
  }
  
  export function activateAdminPoll(token: string, pollId: string): Promise<Poll> {
    return request<Poll>(
      `/api/admin/polls/${pollId}/activate`,
      { method: 'PATCH' },
      token
    );
  }
  
  export function closeAdminPoll(token: string, pollId: string): Promise<Poll> {
    return request<Poll>(
      `/api/admin/polls/${pollId}/close`,
      { method: 'PATCH' },
      token
    );
  }

  export function deleteAdminPoll(token: string, pollId: string): Promise<Poll> {
    return request<Poll>(
      `/api/admin/polls/${pollId}`,
      { method: 'DELETE' },
      token
    );
  }

  export function fetchTopicsSummary(
    token: string
  ): Promise<TopicCategorySummary[]> {
    return request<TopicCategorySummary[]>(
      '/api/admin/topics/summary',
      undefined,
      token
    );
  }