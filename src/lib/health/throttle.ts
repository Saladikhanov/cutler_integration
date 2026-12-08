const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

type ThrottleOptions = {
  now: () => number;
  windowMs?: number;
  maxKeys?: number;
  maxPerWindow?: number;
};

export type Throttle = { shouldSend: (identity: string) => boolean };

export function createThrottle({
  now,
  windowMs = FIFTEEN_MINUTES_MS,
  maxKeys = 100,
  maxPerWindow = 10,
}: ThrottleOptions): Throttle {
  const sentAt = new Map<string, number>();
  let windowStart = Number.NEGATIVE_INFINITY;
  let windowCount = 0;

  function dropExpired(time: number) {
    for (const [identity, at] of sentAt) {
      if (time - at < windowMs) break;
      sentAt.delete(identity);
    }
  }

  return {
    shouldSend(identity) {
      const time = now();
      dropExpired(time);
      if (sentAt.has(identity)) return false;
      if (time - windowStart >= windowMs) {
        windowStart = time;
        windowCount = 0;
      }
      if (windowCount >= maxPerWindow) return false;
      if (sentAt.size >= maxKeys) {
        const oldest = sentAt.keys().next().value;
        if (oldest !== undefined) sentAt.delete(oldest);
      }
      sentAt.set(identity, time);
      windowCount += 1;
      return true;
    },
  };
}
