import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';

interface LiveStatusData {
  isLive: boolean;
  checkedAt: string;
}

const DEFAULT_CHANNEL_HANDLE = '@morayoafolabibrownoffcial';
const SCRAPE_CACHE_TTL_MS = 60_000; // 60 seconds
const API_CACHE_TTL_MS = 180_000; // 3 minutes (protects YouTube Data API daily quota)
const FETCH_TIMEOUT_MS = 4_000;

let cachedStatus: { data: LiveStatusData; expiresAt: number } | null = null;
let inFlightCheck: Promise<LiveStatusData> | null = null;

async function fetchWithTimeout(
  url: string,
  headers: Record<string, string>
): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    return await fetch(url, {
      method: 'GET',
      headers,
      redirect: 'follow',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function checkViaYouTubeDataApi(
  apiKey: string,
  channelId: string
): Promise<boolean> {
  const params = new URLSearchParams({
    part: 'id',
    channelId,
    eventType: 'live',
    type: 'video',
    maxResults: '1',
    key: apiKey,
  });

  const res = await fetchWithTimeout(
    `https://www.googleapis.com/youtube/v3/search?${params.toString()}`,
    { Accept: 'application/json' }
  );

  if (!res.ok) {
    throw new Error(`YouTube Data API responded with ${res.status}`);
  }

  const body = (await res.json()) as { items?: unknown[] };
  return Array.isArray(body.items) && body.items.length > 0;
}

async function checkViaYouTubeLivePage(handle: string): Promise<boolean> {
  const normalizedPath = handle.startsWith('channel/')
    ? handle
    : handle.startsWith('@')
      ? handle
      : `@${handle}`;

  const res = await fetchWithTimeout(
    `https://www.youtube.com/${normalizedPath}/live`,
    {
      'User-Agent':
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    }
  );

  if (!res.ok) {
    throw new Error(`YouTube /live page responded with ${res.status}`);
  }

  const html = await res.text();

  // When a channel is actively streaming, /live embeds canonical /watch?v=... + live markers.
  const hasCanonicalWatch =
    /<link\s+rel="canonical"\s+href="https:\/\/www\.youtube\.com\/watch\?v=[^"]+"/i.test(
      html
    );
  const hasLiveSignal =
    /"isLiveNow"\s*:\s*true/.test(html) || /"isLive"\s*:\s*true/.test(html);
  const isUpcomingPremiere = /"isUpcoming"\s*:\s*true/.test(html);

  return hasCanonicalWatch && hasLiveSignal && !isUpcomingPremiere;
}

async function resolveLiveStatus(): Promise<LiveStatusData> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  const channelId = process.env.YOUTUBE_CHANNEL_ID?.trim();
  const handle =
    process.env.YOUTUBE_CHANNEL_HANDLE?.trim() || DEFAULT_CHANNEL_HANDLE;

  const useOfficialApi = Boolean(apiKey && channelId);
  const ttlMs = useOfficialApi ? API_CACHE_TTL_MS : SCRAPE_CACHE_TTL_MS;

  let isLive = false;
  try {
    if (useOfficialApi && apiKey && channelId) {
      isLive = await checkViaYouTubeDataApi(apiKey, channelId);
    } else {
      isLive = await checkViaYouTubeLivePage(handle);
    }
  } catch (err) {
    console.warn(
      '[LiveStatus] YouTube check failed, defaulting to offline:',
      err instanceof Error ? err.message : err
    );
    // If we had a recent status before a transient failure, preserve it briefly; else offline.
    isLive = false;
  }

  const data: LiveStatusData = {
    isLive,
    checkedAt: new Date().toISOString(),
  };

  cachedStatus = {
    data,
    expiresAt: Date.now() + ttlMs,
  };

  return data;
}

export const getLiveStatus = asyncHandler(
  async (_req: Request, res: Response) => {
    if (process.env.FORCE_YOUTUBE_LIVE?.trim().toLowerCase() === 'true') {
      res.status(200).json({
        success: true,
        data: {
          isLive: true,
          checkedAt: new Date().toISOString(),
        },
      });
      return;
    }

    const now = Date.now();
    if (cachedStatus && now < cachedStatus.expiresAt) {
      res.status(200).json({
        success: true,
        data: cachedStatus.data,
      });
      return;
    }

    // Deduplicate concurrent viewer requests while a YouTube check is in flight.
    if (!inFlightCheck) {
      inFlightCheck = resolveLiveStatus().finally(() => {
        inFlightCheck = null;
      });
    }

    const data = await inFlightCheck;

    res.status(200).json({
      success: true,
      data,
    });
  }
);
