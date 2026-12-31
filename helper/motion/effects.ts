/*
  What answers the pointer and the scroll without the particles. Everything
  works on what the server drew and leaves it complete when it stops.
*/

export const clamp = (x: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, x));

const all = (selector: string, root: HTMLElement | Document) => [
  ...root.querySelectorAll<HTMLElement>(selector)
];

/** One highlight for a list: it glides to what the pointer is on. */
export function glide(box: HTMLElement) {
  const off = new AbortController();
  const mark = box.querySelector<HTMLElement>('.glide')!;

  const moveTo = (item: HTMLElement | null) => {
    if (item) {
      // The first time it appears in place.
      if (mark.style.opacity !== '1') mark.style.transitionProperty = 'opacity';
      mark.style.width = `${item.offsetWidth}px`;
      mark.style.height = `${item.offsetHeight}px`;
      mark.style.translate = `${item.offsetLeft}px ${item.offsetTop}px`;
      void mark.offsetWidth;
      mark.style.transitionProperty = '';
    }
    mark.style.opacity = item ? '1' : '0';
  };
  const settle = () =>
    moveTo(box.querySelector<HTMLElement>('[data-glide-item][aria-current]'));

  box.addEventListener(
    'pointerover',
    ({ target, pointerType }) => {
      const item = (target as Element).closest<HTMLElement>(
        '[data-glide-item]'
      );
      if (item && pointerType === 'mouse') moveTo(item);
    },
    off
  );
  box.addEventListener('pointerleave', settle, off);
  return { settle, stop: () => off.abort() };
}

/** A button that leans towards the pointer. */
export function magnet(button: HTMLElement, { signal }: AbortController) {
  button.addEventListener(
    'pointermove',
    event => {
      if (event.pointerType !== 'mouse') return;
      const { x, y, width, height } = button.getBoundingClientRect();
      button.style.translate = `${(event.clientX - x - width / 2) * 0.2}px ${(event.clientY - y - height / 2) * 0.3}px`;
    },
    { signal }
  );
  button.addEventListener(
    'pointerleave',
    () => {
      button.style.translate = '';
    },
    { signal }
  );
}

/** A picture that turns with the pointer, by up to `data-tilt` degrees. */
export function tilt(stage: HTMLElement, { signal }: AbortController) {
  const picture = stage.querySelector<HTMLElement>('.tilt')!;
  const most = Number(stage.dataset.tilt);

  stage.addEventListener(
    'pointermove',
    event => {
      if (event.pointerType !== 'mouse') return;
      const box = stage.getBoundingClientRect();
      const x = (event.clientX - box.x) / box.width;
      const y = (event.clientY - box.y) / box.height;
      picture.style.cssText += `;--turn-x:${(0.5 - y) * most}deg;--turn-y:${(x - 0.5) * most}deg;--light-x:${x * 100}%;--light-y:${y * 100}%;--light:1`;
    },
    { signal }
  );
  stage.addEventListener(
    'pointerleave',
    () => {
      for (const name of ['--turn-x', '--turn-y', '--light']) {
        picture.style.removeProperty(name);
      }
    },
    { signal }
  );
}

/** Letters that grow wide and light under the pointer, each on a spring. */
export function letters(root: Document) {
  const WIDTH = 114;
  const WEIGHT = 720;
  const springs = all('[data-letter]', root).map(element => ({
    element,
    width: WIDTH,
    weight: WEIGHT,
    widthSpeed: 0,
    weightSpeed: 0
  }));

  return (pointer: { x: number; y: number; on: number }) => {
    for (const spring of springs) {
      const box = spring.element.getBoundingClientRect();
      const distance = Math.hypot(
        pointer.x - box.x - box.width / 2,
        (pointer.y - box.y - box.height / 2) * 0.8
      );
      const pull = pointer.on * Math.exp(-((distance / 190) ** 2));
      spring.widthSpeed =
        (spring.widthSpeed + (WIDTH + 11 * pull - spring.width) * 0.1) * 0.76;
      spring.weightSpeed =
        (spring.weightSpeed + (WEIGHT - 420 * pull - spring.weight) * 0.1) *
        0.76;
      spring.width += spring.widthSpeed;
      spring.weight += spring.weightSpeed;
      if (Math.abs(spring.widthSpeed) + Math.abs(spring.weightSpeed) > 0.02) {
        spring.element.style.setProperty('--wdth', spring.width.toFixed(1));
        spring.element.style.setProperty('--wght', spring.weight.toFixed(0));
      }
    }
  };
}

/** Words that light up one after another as their text passes the screen. */
export function words(section: HTMLElement) {
  const list = all('[data-word]', section);

  return () => {
    const { top, bottom, height } = section.getBoundingClientRect();
    if (top > innerHeight || bottom < 0) return;
    const read = clamp((innerHeight * 0.7 - top) / (height * 0.62));
    list.forEach((word, i) =>
      word.toggleAttribute('data-unread', i >= read * list.length)
    );
  };
}

/** The month a share of the axis stands for, counted from `start` (YYYY-MM). */
export function monthAt(share: number, start: string, months: number) {
  const [year, month] = start.split('-').map(Number);
  const passed = Math.min(months - 1, Math.floor(clamp(share) * months));
  const count = month - 1 + passed;
  return { year: year + Math.floor(count / 12), month: count % 12 };
}

/**
 * Plays the career with the scroll: the calendar runs, and every bar fills as
 * its time passes. Returns how far it is, for the particles.
 */
export function career(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>('[data-career]')!;
  const month = stage.querySelector<HTMLElement>('[data-month]')!;
  const digits = all('[data-digit]', stage);
  const start = stage.dataset.start!;
  const months = Number(stage.dataset.months);
  const timed = (selector: string, root = stage) =>
    all(selector, root).map(element => ({
      element,
      from: Number(element.dataset.from) / 100,
      to: Number(element.dataset.to) / 100
    }));
  const rows = all('[data-row]', stage).map(element => {
    const bars = timed('[data-from]', element);
    return { element, bars, from: Math.min(...bars.map(bar => bar.from)) };
  });
  const running = timed('[data-role]');
  let shown = '';

  const show = (share: number) => {
    for (const { element, bars, from } of rows) {
      element.toggleAttribute('data-ahead', share < from);
      for (const bar of bars) {
        const filled =
          bar.to > bar.from
            ? clamp((share - bar.from) / (bar.to - bar.from))
            : Number(share >= bar.from);
        bar.element.style.setProperty('--filled', String(filled));
      }
    }
    const date = monthAt(share, start, months);
    const key = `${date.year}-${date.month}`;
    if (key === shown) return;
    shown = key;
    month.textContent = new Date(
      Date.UTC(date.year, date.month)
    ).toLocaleDateString('en', { month: 'long', timeZone: 'UTC' });
    [...String(date.year)].forEach((digit, i) =>
      digits[i].style.setProperty('--digit', digit)
    );
    for (const { element, from, to } of running) {
      element.hidden = share < from - 1e-6 || share > to;
    }
  };

  return {
    /** `y` is where the page stands, which trails the real scroll a little. */
    scroll(y: number) {
      const top = section.offsetTop;
      const length = section.offsetHeight - innerHeight;
      // The last stretch holds the finished picture.
      const share = clamp(((y - top) / length) * 1.12 - 0.01);
      show(share);
      return share;
    },
    finish: () => show(1)
  };
}
