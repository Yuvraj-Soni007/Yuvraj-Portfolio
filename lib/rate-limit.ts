import { createSupabaseAdminClient } from "@/lib/supabase/server";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const MAX_IN_MEMORY_KEYS = 2000;
const rateLimitStore = new Map<string, RateLimitEntry>();

function pruneExpiredEntries(now: number) {
  if (rateLimitStore.size < MAX_IN_MEMORY_KEYS) return;
  for (const [k, entry] of rateLimitStore.entries()) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(k);
    }
  }
  // If still saturated under burst, evict oldest entries
  while (rateLimitStore.size >= MAX_IN_MEMORY_KEYS) {
    const firstKey = rateLimitStore.keys().next().value;
    if (!firstKey) break;
    rateLimitStore.delete(firstKey);
  }
}

export function checkRateLimit(
  key: string,
  limit = 5,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  pruneExpiredEntries(now);

  const existing = rateLimitStore.get(key);

  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: limit - 1,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: limit - existing.count,
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

/**
 * Uses PostgreSQL `consume_rate_limit` RPC when available so limits persist
 * across Vercel serverless cold starts and concurrent instances. Falls back cleanly
 * to the bounded in-memory limiter if the DB RPC is unavailable.
 */
export async function consumePersistentRateLimit(
  key: string,
  limit = 5,
  windowMs = 10 * 60 * 1000
): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    try {
      const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));
      const { data, error } = await supabase.rpc("consume_rate_limit", {
        p_key: key,
        p_limit: limit,
        p_window_seconds: windowSeconds,
      });

      const row = Array.isArray(data) ? data[0] : data;
      if (!error && row && typeof row.allowed === "boolean") {
        return {
          allowed: row.allowed,
          remaining: Number(row.remaining ?? 0),
          retryAfterSeconds: Number(row.retry_after_seconds ?? windowSeconds),
        };
      }
    } catch {
      // Fallback to bounded in-memory limiter
    }
  }

  return checkRateLimit(key, limit, windowMs);
}
