// Keep headroom for accents on loud tracks. Smooth in milliseconds, not frames.
export function localNeedle(previous, level, elapsedMs) {
  const target = Math.min(1, 1.25 * level / (level + 0.32));
  const tau = target > previous ? 24 : 76;
  return previous + (target - previous) * -Math.expm1(-elapsedMs / tau);
}
