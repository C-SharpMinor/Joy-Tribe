import { AdminConfig } from '../models/adminConfig.js';

const CACHE_TTL_MS = 30_000;

let cachedVersion: { value: number; expiresAt: number } | null = null;

/**
 * Returns the active admin token version (cached 30s in memory).
 * Incremented on password change so previously issued JWTs are immediately rejected.
 */
export async function getActiveTokenVersion(): Promise<number> {
  const now = Date.now();
  if (cachedVersion && now < cachedVersion.expiresAt) {
    return cachedVersion.value;
  }

  const stored = await AdminConfig.findOne({ key: 'admin' })
    .select('tokenVersion')
    .lean();
  const version =
    typeof stored?.tokenVersion === 'number' && stored.tokenVersion >= 1
      ? stored.tokenVersion
      : 1;

  cachedVersion = {
    value: version,
    expiresAt: now + CACHE_TTL_MS,
  };

  return version;
}

export function setCachedTokenVersion(version: number): void {
  cachedVersion = {
    value: version,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };
}
