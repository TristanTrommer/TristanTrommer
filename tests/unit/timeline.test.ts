import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pointOf, spanOf, yearsOnAxis } from '@/helper/timeline';

/** The first of a month, `month` counted from 1. */
const month = (year: number, month: number) =>
  new Date(Date.UTC(year, month - 1));

// The first role began in August 2021: to July 2026 the axis has 60 months.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(Date.UTC(2026, 6, 10)));
  return () => vi.useRealTimers();
});

describe('the time axis', () => {
  it('runs from the first role to the end of this month', () => {
    expect(spanOf(month(2021, 8), 'Present')).toEqual({ x: 0, width: 100 });
  });

  it('counts both the first and the last month of a role', () => {
    const { x, width } = spanOf(month(2024, 8), month(2025, 1));
    expect(x).toBeCloseTo(60);
    expect(width).toBeCloseTo(10);
  });

  it('puts a role right behind the one before it', () => {
    const before = spanOf(month(2021, 8), month(2024, 6));
    const after = spanOf(month(2024, 7), month(2025, 5));
    expect(before.x + before.width).toBeCloseTo(after.x);
  });

  it('places a day within its month, and none from before the axis', () => {
    expect(pointOf(month(2024, 8))).toBeCloseTo(60);
    expect(pointOf(new Date(Date.UTC(2024, 7, 16)))).toBeGreaterThan(60.5);
    expect(pointOf(month(2021, 7))).toBeNull();
  });

  it('marks every January', () => {
    expect(yearsOnAxis().map(({ year }) => year)).toEqual([
      2022, 2023, 2024, 2025, 2026
    ]);
    expect(yearsOnAxis()[0].x).toBeCloseTo((5 / 60) * 100);
  });
});
