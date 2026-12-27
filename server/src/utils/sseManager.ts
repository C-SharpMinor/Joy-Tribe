import { Request, Response } from 'express';

export type PublicSseEvent =
  | 'poll:updated'
  | 'poll:activated'
  | 'poll:closed'
  | 'poll:deleted';

export type AdminSseEvent =
  | 'submission:created'
  | 'submission:updated'
  | 'submission:deleted';

const HEARTBEAT_INTERVAL_MS = 25_000;
const MAX_PUBLIC_SSE_CLIENTS = Number(process.env.MAX_PUBLIC_SSE_CLIENTS) || 2500;
const MAX_PUBLIC_SSE_PER_IP = Number(process.env.MAX_PUBLIC_SSE_PER_IP) || 10;
const MAX_ADMIN_SSE_CLIENTS = Number(process.env.MAX_ADMIN_SSE_CLIENTS) || 50;

const publicClients = new Set<Response>();
const adminClients = new Set<Response>();
const publicClientsByIp = new Map<string, number>();

const formatEvent = (event: string, data: unknown): string => {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
};

const getClientIp = (req: Request): string => {
  return req.ip || req.socket.remoteAddress || 'unknown';
};

const registerClient = (
  req: Request,
  res: Response,
  pool: Set<Response>,
  streamName: 'public' | 'admin'
): void => {
  const clientIp = getClientIp(req);

  // Enforce global & per-IP SSE connection caps (AUDIT.md S2)
  if (streamName === 'public') {
    const ipCount = publicClientsByIp.get(clientIp) ?? 0;
    if (pool.size >= MAX_PUBLIC_SSE_CLIENTS || ipCount >= MAX_PUBLIC_SSE_PER_IP) {
      res.status(503).json({
        success: false,
        message: 'Live stream capacity reached. Please retry shortly.',
      });
      return;
    }
    publicClientsByIp.set(clientIp, ipCount + 1);
  } else if (pool.size >= MAX_ADMIN_SSE_CLIENTS) {
    res.status(503).json({
      success: false,
      message: 'Admin live stream capacity reached. Close extra studio tabs and retry.',
    });
    return;
  }

  // Keep underlying TCP socket open & flush SSE frames immediately without Nagle delay
  req.socket.setTimeout(0);
  req.socket.setNoDelay(true);
  req.socket.setKeepAlive(true, 15_000);

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Content-Encoding', 'identity');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Prevents Nginx/cloud proxies from buffering events
  res.flushHeaders();

  pool.add(res);
  console.log(`[SSE] ${streamName} client connected (active: ${pool.size})`);

  // Send an immediate confirmation frame so clients know the stream is live
  res.write(
    formatEvent('connected', {
      stream: streamName,
      timestamp: new Date().toISOString(),
    })
  );

  let cleanedUp = false;

  const cleanup = (): void => {
    if (cleanedUp) return;
    cleanedUp = true;

    clearInterval(heartbeat);
    pool.delete(res);

    if (streamName === 'public') {
      const remaining = (publicClientsByIp.get(clientIp) ?? 1) - 1;
      if (remaining <= 0) {
        publicClientsByIp.delete(clientIp);
      } else {
        publicClientsByIp.set(clientIp, remaining);
      }
    }

    console.log(`[SSE] ${streamName} client disconnected (active: ${pool.size})`);

    if (!res.writableEnded) {
      res.end();
    }
  };

  // SSE comment frame (ignored by EventSource listeners, keeps idle connections open)
  const heartbeat = setInterval(() => {
    if (res.writableEnded || res.destroyed) {
      cleanup();
      return;
    }
    try {
      res.write(': ping\n\n');
    } catch {
      cleanup();
    }
  }, HEARTBEAT_INTERVAL_MS);

  // IMPORTANT: Listen to `res` close/error — NOT `req.on('close')`.
  // In Node 16-22+, `req` emits 'close' immediately once the empty GET request body ends,
  // which previously evicted active admin SSE clients right after sending `connected`.
  res.on('close', cleanup);
  res.on('error', cleanup);
};

const broadcast = (pool: Set<Response>, event: string, data: unknown): void => {
  if (pool.size === 0) return;

  const frame = formatEvent(event, data);

  for (const res of pool) {
    if (res.writableEnded || res.destroyed) {
      pool.delete(res);
      continue;
    }
    try {
      res.write(frame);
    } catch {
      pool.delete(res);
    }
  }
};

export const addPublicClient = (req: Request, res: Response): void => {
  registerClient(req, res, publicClients, 'public');
};

export const addAdminClient = (req: Request, res: Response): void => {
  registerClient(req, res, adminClients, 'admin');
};

export const broadcastPublic = (event: PublicSseEvent, data: unknown): void => {
  broadcast(publicClients, event, data);
};

export const broadcastAdmin = (event: AdminSseEvent, data: unknown): void => {
  broadcast(adminClients, event, data);
};

const closePool = (pool: Set<Response>): void => {
  for (const res of pool) {
    if (!res.writableEnded) {
      res.end();
    }
  }
  pool.clear();
};

export const closeAdminClients = (): void => {
  closePool(adminClients);
};

export const closeAllClients = (): void => {
  closePool(publicClients);
  publicClientsByIp.clear();
  closePool(adminClients);
};