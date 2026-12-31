/*
  Where the particles can be. A shape is four numbers per particle, which the
  shader (`shaders.ts`) reads in its own way: a point of a picture, a place on
  a bar of the trace, a spot on the sea.
*/

export type Shape = Float32Array<ArrayBuffer>;

/** Random numbers that are the same on every visit, four per particle. */
export function seedsFor(count: number): Shape {
  const seeds = new Float32Array(count * 4);
  let state = 7;
  for (let i = 0; i < seeds.length; i++) {
    state = (state * 16807) % 2147483647;
    seeds[i] = (state - 1) / 2147483646;
  }
  return seeds;
}

export const fill = (
  seeds: Shape,
  particle: (a: number, b: number, c: number, i: number) => number[]
): Shape => {
  const shape = new Float32Array(seeds.length);
  for (let i = 0; i < seeds.length / 4; i++) {
    shape.set(
      particle(seeds[i * 4], seeds[i * 4 + 1], seeds[i * 4 + 2], i),
      i * 4
    );
  }
  return shape;
};

/** Neighbours in a shape must not be neighbours in the list, or they would leave together. */
function shuffle(shape: Shape, seeds: Shape) {
  for (let i = shape.length / 4 - 1; i > 0; i--) {
    const j = Math.floor(seeds[i * 4] * (i + 1));
    for (let k = 0; k < 4; k++) {
      [shape[i * 4 + k], shape[j * 4 + k]] = [
        shape[j * 4 + k],
        shape[i * 4 + k]
      ];
    }
  }
  return shape;
}

/**
 * Points spread evenly over what a picture shows, so that it still reads as
 * one. `keep` answers with the two numbers a point carries, or null for none.
 */
export function sample(
  { width, height, data }: Pick<ImageData, 'width' | 'height' | 'data'>,
  seeds: Shape,
  keep: (
    pixel: [r: number, g: number, b: number, a: number],
    x: number,
    y: number
  ) => [number, number] | null
): Shape {
  const count = seeds.length / 4;
  const shape = new Float32Array(seeds.length);
  let kept = 0;
  for (let i = 0; kept < count && i < count * 60; i++) {
    // The R2 sequence: even like a grid, but without its lines.
    const x = (0.5 + i * 0.7548776662466927) % 1;
    const y = (0.5 + i * 0.5698402909980532) % 1;
    const at = (Math.floor(y * height) * width + Math.floor(x * width)) * 4;
    const carried = keep(
      [data[at], data[at + 1], data[at + 2], data[at + 3]],
      x,
      y
    );
    if (carried) shape.set([x, y, ...carried], kept++ * 4);
  }
  for (let i = kept; kept > 0 && i < count; i++) {
    shape.copyWithin(i * 4, (i % kept) * 4, (i % kept) * 4 + 4);
  }
  return shuffle(shape, seeds);
}

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const contextFor = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', { willReadFrequently: true })!;
};

/** The portrait without the blue sky behind it: how light a point is, and how sure. */
export function faceShape(image: HTMLImageElement, seeds: Shape) {
  const size = 512;
  const context = contextFor(size, size);
  context.drawImage(image, 0, 0, size, size);

  return sample(
    context.getImageData(0, 0, size, size),
    seeds,
    ([r, g, b, a], x, y) => {
      if (a < 200) return null;
      const sky = smooth(14, 60, b - r) * smooth(70, 150, b);
      const rim = smooth(1, 0.86, Math.hypot(x - 0.5, y - 0.5) * 2);
      const sure = (1 - sky) * rim;
      return sure > 0.06 ? [(0.3 * r + 0.59 * g + 0.11 * b) / 255, sure] : null;
    }
  );
}

/** The letters of a one-line heading, exactly where the page sets them. */
export function textShape(heading: HTMLElement, seeds: Shape) {
  const scale = 2;
  const box = heading.getBoundingClientRect();
  const style = getComputedStyle(heading);
  const size = parseFloat(style.fontSize) * scale;
  const context = contextFor(
    Math.ceil(box.width * scale),
    Math.ceil(box.height * scale)
  );
  const { width, height } = context.canvas;
  const text = heading.textContent!;
  context.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  // Safari has neither yet; the width below makes up for it.
  if ('fontStretch' in context) context.fontStretch = 'expanded';
  if ('letterSpacing' in context) {
    context.letterSpacing = `${parseFloat(style.letterSpacing) * scale}px`;
  }
  context.scale(width / context.measureText(text).width, 1);
  context.fillText(text, 0, height * 0.5 + size * 0.36);

  return sample(context.getImageData(0, 0, width, height), seeds, pixel =>
    pixel[3] > 128 ? [0, 1] : null
  );
}

export interface TraceBar {
  from: number;
  to: number;
  /** Its middle, as a share of the plot's height. */
  y: number;
  /** The number of its colour in the shader; 0 is ink. */
  color: number;
}

/** Every bar gets particles by its length, a point in time only a few. */
export function traceShape(bars: TraceBar[], seeds: Shape) {
  const count = seeds.length / 4;
  const weights = bars.map(({ from, to }) =>
    to > from ? Math.max(to - from, 0.07) : 0.012
  );
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const shape = new Float32Array(seeds.length);
  let i = 0;
  let passed = 0;
  bars.forEach(({ from, to, y, color }, bar) => {
    passed += weights[bar];
    for (; i < Math.round((passed / total) * count); i++) {
      shape.set([from, to, y, color], i * 4);
    }
  });
  return shuffle(shape, seeds);
}
