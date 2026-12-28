import { localNeedle } from './needle';

test('loud accents still move the needle and it falls between beats', () => {
  const base = localNeedle(0, 0.35, 500);
  const accent = localNeedle(base, 0.85, 40);
  expect(accent - base).toBeGreaterThan(0.18);
  expect(localNeedle(accent, 0, 160)).toBeLessThan(0.15);
});

test('a 100 ms pulse has the same response on 60, 90 and 120 Hz screens', () => {
  const pulse = hz => Array.from({length: hz / 10}).reduce(
    value => localNeedle(value, 0.5, 1000 / hz), 0);
  expect(pulse(60)).toBeCloseTo(pulse(90), 6);
  expect(pulse(60)).toBeCloseTo(pulse(120), 6);
});
