import * as Sentry from '@sentry/nextjs';
import { career, glide, letters, magnet, tilt, words } from './effects';
import { particles } from './particles';

/**
 * Sets the home page in motion and answers with what stops it. Without
 * JavaScript, WebGL or the wish for motion the page is complete as it stands.
 */
export function startMotion(host: HTMLElement) {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = new AbortController();
  const { signal } = off;
  const pointer = { x: -999, y: -999, on: 0, energy: 0 };
  const pulse = { x: 0, y: 0, age: 9 };
  let engine: Awaited<ReturnType<typeof particles>> = null;
  let request = 0;

  for (const list of document.querySelectorAll<HTMLElement>(
    'main [data-glide]'
  )) {
    signal.addEventListener('abort', glide(list).stop);
  }

  const trace = career(document.querySelector<HTMLElement>('.career')!);
  const spell = letters(document);
  const light = words(document.querySelector<HTMLElement>('#about')!);

  if (still) {
    trace.finish();
  } else {
    document
      .querySelectorAll<HTMLElement>('[data-magnet]')
      .forEach(button => magnet(button, off));
    document
      .querySelectorAll<HTMLElement>('[data-tilt]')
      .forEach(stage => tilt(stage, off));
    addEventListener(
      'pointermove',
      ({ pointerType, clientX, clientY }) => {
        if (pointerType !== 'mouse') return;
        const way = Math.hypot(clientX - pointer.x, clientY - pointer.y);
        pointer.energy = Math.min(1, pointer.energy + way * 0.008);
        Object.assign(pointer, { x: clientX, y: clientY, on: 1 });
      },
      { signal, passive: true }
    );
    root.addEventListener(
      'pointerleave',
      () => {
        pointer.on = 0;
      },
      { signal }
    );
    addEventListener(
      'pointerdown',
      ({ target, clientX, clientY }) => {
        if ((target as Element).closest('a, button, input, textarea, summary'))
          return;
        Object.assign(pulse, { x: clientX, y: clientY, age: 0.001 });
      },
      { signal }
    );
  }

  let y = scrollY;
  let last = performance.now();
  const frame = (now: number) => {
    const seconds = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    y += (scrollY - y) * (still ? 1 : 1 - Math.exp(-seconds * 8));
    if (Math.abs(scrollY - y) < 0.3) y = scrollY;
    pointer.energy *= Math.exp(-seconds * 1.5);
    pulse.age += seconds;

    let played = 1;
    if (!still) {
      played = trace.scroll(y);
      light();
      if (scrollY < innerHeight) spell(pointer);
    }
    engine?.draw({ y, seconds, played, pointer, pulse });
    request = requestAnimationFrame(frame);
  };
  request = requestAnimationFrame(frame);

  particles(host, { still, signal }).then(
    started => {
      if (signal.aborted) return started?.stop();
      engine = started;
      if (!started) root.dataset.particles = 'off';
    },
    error => {
      root.dataset.particles = 'off';
      Sentry.captureException(error);
    }
  );

  return () => {
    off.abort();
    cancelAnimationFrame(request);
    engine?.stop();
    delete root.dataset.particles;
  };
}
