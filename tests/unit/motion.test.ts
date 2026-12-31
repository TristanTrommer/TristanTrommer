import { afterEach, describe, expect, it, vi } from 'vitest';
import { career, monthAt } from '@/helper/motion/effects';
import { type Stop, stageAt } from '@/helper/motion/particles';
import { sample, seedsFor, traceShape } from '@/helper/motion/shapes';

describe('monthAt', () => {
  it('counts through the axis from its first month to its last', () => {
    expect(monthAt(0, '2021-08', 65)).toEqual({ year: 2021, month: 7 });
    expect(monthAt(5 / 65, '2021-08', 65)).toEqual({ year: 2022, month: 0 });
    expect(monthAt(1, '2021-08', 65)).toEqual({ year: 2026, month: 11 });
    expect(monthAt(-1, '2021-08', 65)).toEqual({ year: 2021, month: 7 });
  });
});

describe('stageAt', () => {
  const stops: Stop[] = [
    [-1, 100],
    [300, 900],
    [1000, Infinity]
  ];

  it('stands in a shape, and is on the way between two', () => {
    expect(stageAt(stops, 0)).toEqual({ to: 0, progress: 1 });
    expect(stageAt(stops, 200)).toEqual({ to: 1, progress: 0.5 });
    expect(stageAt(stops, 600)).toEqual({ to: 1, progress: 1 });
    expect(stageAt(stops, 950)).toEqual({ to: 2, progress: 0.5 });
    expect(stageAt(stops, 5000)).toEqual({ to: 2, progress: 1 });
  });
});

describe('the shapes', () => {
  const seeds = seedsFor(1000);

  it('puts particles only where the picture shows something', () => {
    // The left half is opaque.
    const data = new Uint8ClampedArray(4 * 4 * 4);
    for (let i = 0; i < 16; i++) data[i * 4 + 3] = i % 4 < 2 ? 255 : 0;
    const shape = sample({ width: 4, height: 4, data }, seeds, pixel =>
      pixel[3] > 128 ? [0, 1] : null
    );

    expect(shape).toHaveLength(4000);
    for (let i = 0; i < 1000; i++) {
      expect(shape[i * 4]).toBeLessThan(0.5);
      expect(shape[i * 4 + 3]).toBe(1);
    }
  });

  it('gives every bar of the trace its share', () => {
    const shape = traceShape(
      [
        { from: 0, to: 0.6, y: 0.2, color: 1 },
        { from: 0.6, to: 0.9, y: 0.5, color: 2 },
        { from: 0.95, to: 0.95, y: 0.8, color: 0 }
      ],
      seeds
    );
    const count = (color: number) =>
      Array.from({ length: 1000 }, (_, i) => shape[i * 4 + 3]).filter(
        value => value === color
      ).length;

    expect(count(1) + count(2) + count(0)).toBe(1000);
    expect(count(1) / count(2)).toBeCloseTo(2, 1);
    expect(count(0)).toBeGreaterThan(5);
  });
});

describe('career', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('plays the trace with the scroll and ends complete', () => {
    vi.stubGlobal('innerHeight', 1000);
    document.body.innerHTML = `<section>
      <div data-career data-start="2021-08" data-months="65">
        <p data-month></p>${'<i data-digit></i>'.repeat(4)}
        <li data-role data-from="0" data-to="50"></li>
        <li data-role data-from="50" data-to="100"></li>
        <a data-row><b data-from="0" data-to="50"></b></a>
        <a data-row><b data-from="50" data-to="100"></b></a>
      </div>
    </section>`;
    const section = document.querySelector('section')!;
    Object.defineProperties(section, {
      offsetTop: { value: 1000 },
      offsetHeight: { value: 4000 }
    });
    const [first, second] = document.querySelectorAll<HTMLElement>('b');
    const [before, after] = document.querySelectorAll<HTMLElement>('li');
    const trace = career(section);

    trace.scroll(1000 + 3000 * 0.25);
    expect(document.querySelector('p')!.textContent).toBe('January');
    expect(Number(first.style.getPropertyValue('--filled'))).toBeCloseTo(0.54);
    expect(second.parentElement).toHaveAttribute('data-ahead');
    expect([before.hidden, after.hidden]).toEqual([false, true]);

    trace.scroll(9000);
    expect(document.querySelector('p')!.textContent).toBe('December');
    expect(second.style.getPropertyValue('--filled')).toBe('1');
    expect(second.parentElement).not.toHaveAttribute('data-ahead');
    expect([before.hidden, after.hidden]).toEqual([true, false]);
  });
});
