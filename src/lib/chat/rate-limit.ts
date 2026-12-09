type Bucket = { tokens: number; updatedAt: number };

const buckets = new Map<string, Bucket>();
const capacity = 10;
const refillPerSecond = capacity / 60;
const bucketExpiryMs = 15 * 60 * 1000;

export function allowChatRequest(key: string, now = Date.now()) {
  if (buckets.size > 2_000) {
    for (const [bucketKey, bucket] of buckets) {
      if (now - bucket.updatedAt > bucketExpiryMs) buckets.delete(bucketKey);
    }
  }

  const previous = buckets.get(key) ?? { tokens: capacity, updatedAt: now };
  const elapsedSeconds = Math.max(0, (now - previous.updatedAt) / 1000);
  const tokens = Math.min(capacity, previous.tokens + elapsedSeconds * refillPerSecond);
  if (tokens < 1) {
    buckets.set(key, { tokens, updatedAt: now });
    return false;
  }
  buckets.set(key, { tokens: tokens - 1, updatedAt: now });
  return true;
}
