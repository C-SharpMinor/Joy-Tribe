import { Request, Response } from 'express';

export type PublicSseEvent =
  | 'poll:updated'
  | 'poll:activated'
  | 'poll:closed'
  | 'poll:deleted';
export type AdminSseEvent = 'submission:created' | 'submission:updated';

const HEARTBEAT_INTERVAL_MS = 25_000;

const publicClients = new Set<Response>();
const adminClients = new Set<Response>();

const formatEvent = (event: string, data: unknown): string => {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
};

const registerClient = (
  req: Request,
  res: Response,
  pool: Set<Response>,
  streamName: 'public' | 'admin'
): void => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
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

  req.on('close', cleanup);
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
  
  export const closeAllClients = (): void => {
    closePool(publicClients);
    closePool(adminClients);
  };