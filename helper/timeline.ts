import { roles } from '@/data/career';
import { elapsedTime } from '@/helper/helper';

const FIRST = new Date(Math.min(...roles.map(r => r.startDate.getTime())));

const months = (from: Date, to: Date | 'Present') => {
  const { years, months } = elapsedTime(from, to);
  return years * 12 + months;
};

/** Where the axis begins and how many months it has. */
export const axis = () => ({ start: FIRST, months: months(FIRST, 'Present') });

/**
 * The one time axis of the page: from the first role to the end of the current
 * month, in percent. A month counts from its first day to its last.
 */
export const spanOf = (start: Date, end: Date | 'Present') => {
  const total = months(FIRST, 'Present');
  return {
    x: ((months(FIRST, start) - 1) / total) * 100,
    width: (months(start, end) / total) * 100
  };
};

/** Where a day stands on the axis, or null before it begins. */
export const pointOf = (date: Date) => {
  if (date < FIRST) return null;
  const month = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth()));
  const { x, width } = spanOf(month, month);
  return Math.min(x + ((date.getUTCDate() - 1) / 31) * width, 100);
};

/** Every January on the axis. */
export const yearsOnAxis = () => {
  const years = [];
  for (
    let year = FIRST.getUTCFullYear() + 1;
    year <= new Date().getUTCFullYear();
    year++
  ) {
    years.push({ year, x: pointOf(new Date(Date.UTC(year, 0)))! });
  }
  return years;
};
