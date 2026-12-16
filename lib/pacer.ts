// Spaces out model calls so the provider's per-minute limit is not exceeded.
// One pacer is shared by every trial, because they share one API quota.
export type Pacer = (onWait: () => void) => Promise<void>;

const WINDOW_MS = 61_000;

export function createPacer(
  perMinute: number,
  sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  now = Date.now,
): Pacer {
  const starts: number[] = []; // planned start times, oldest first
  return async (onWait) => {
    if (perMinute === 0) return;
    const at = starts.length < perMinute ? now() : Math.max(now(), starts[starts.length - perMinute] + WINDOW_MS);
    // Reserved before waiting, so parallel callers cannot take the same slot.
    starts.push(at);
    if (starts.length > perMinute) starts.shift();
    if (at > now()) {
      onWait();
      await sleep(at - now());
    }
  };
}
