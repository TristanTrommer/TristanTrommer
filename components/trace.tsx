import type { CSSProperties } from 'react';
import { certification, type Role, roles } from '@/data/career';
import { elapsedTimeString, formatMonth } from '@/helper/helper';
import type { IRSSItem } from '@/helper/rssJson';
import { axis, pointOf, spanOf, yearsOnAxis } from '@/helper/timeline';

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);

const nameOf = ({ employmentType, title, company }: Role) =>
  `${employmentType === 'Apprenticeship' ? employmentType : title}, ${company.name}`;

/** A row's name stands at the start of its bar, or at the end near the edge. */
const side = (x: number) => (x > 50 ? 'end' : 'start');

function Row({
  href,
  name,
  detail,
  from,
  to,
  color,
  points
}: {
  href: string;
  name: string;
  detail: string;
  from: number;
  to: number;
  color: string;
  points?: number[];
}) {
  return (
    <li>
      <a
        href={href}
        data-row
        data-side={side(from)}
        style={
          { '--from': from, '--to': to, '--color': color } as CSSProperties
        }
      >
        <span className="trace-name">
          {name}
          <span className="sr-only">{detail}</span>
        </span>
        {points ? (
          points.map((x, i) => (
            <span
              key={i}
              aria-hidden="true"
              data-from={x}
              data-to={x}
              className="trace-bar trace-point"
              style={{ '--from': x } as CSSProperties}
            />
          ))
        ) : (
          <span
            aria-hidden="true"
            data-from={from}
            data-to={to}
            className="trace-bar"
          />
        )}
      </a>
    </li>
  );
}

/**
 * The career on one time axis. As drawn here it is complete; the motion of the
 * page (`helper/motion`) plays it month by month with the scroll.
 */
export default function Trace({ posts }: { posts: IRSSItem[] }) {
  const { start, months } = axis();
  const now = new Date();
  const points = posts
    .map(post => pointOf(new Date(post.published)))
    .filter(x => x !== null);
  const certified = pointOf(certification.issued);

  return (
    <section aria-label="Career" className="career">
      <figure
        className="career-stage"
        data-career
        data-start={start.toISOString().slice(0, 7)}
        data-months={months}
      >
        <div
          aria-hidden="true"
          className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-2"
        >
          <div>
            <p
              data-month
              className="text-[clamp(1.2rem,2vw,1.7rem)] leading-normal font-semibold type-wide"
            >
              {now.toLocaleDateString('en', { month: 'long', timeZone: 'UTC' })}
            </p>
            <div className="year">
              {[...String(now.getUTCFullYear())].map((current, i) => (
                <span
                  key={i}
                  data-digit
                  style={{ '--digit': current } as CSSProperties}
                >
                  {DIGITS.map(digit => (
                    <b key={digit}>{digit}</b>
                  ))}
                </span>
              ))}
            </div>
          </div>
          <ul className="flex min-h-[3.2em] flex-col justify-end text-[clamp(1rem,1.35vw,1.15rem)] leading-normal">
            {roles.map(role => (
              <li
                key={role.id}
                data-role
                data-from={spanOf(role.startDate, role.endDate).x}
                data-to={endOf(role)}
                hidden={role.endDate !== 'Present'}
                className="flex items-center gap-2.5 before:size-2.5 before:flex-none before:rounded-full before:bg-(--color) [&[hidden]]:hidden"
                style={{ '--color': role.company.color } as CSSProperties}
              >
                {nameOf(role)}
              </li>
            ))}
          </ul>
        </div>

        <div className="wrap">
          <figcaption className="mb-4 text-muted">
            My work since August 2021, month by month. Select a bar to read
            about it.
          </figcaption>
          <div data-shape="trace" className="plot">
            <div aria-hidden="true">
              {yearsOnAxis().map(({ year, x }) => (
                <span
                  key={year}
                  className="plot-year"
                  style={{ left: `${x}%` }}
                >
                  {/* A year that has just begun has no room for its number. */}
                  {x < 93 && year}
                </span>
              ))}
            </div>
            <ol>
              {roles
                .toSorted((a, b) => +a.startDate - +b.startDate)
                .map(role => (
                  <Row
                    key={role.id}
                    href={`#${role.id}`}
                    name={nameOf(role)}
                    detail={`, ${formatMonth(role.startDate)} to ${formatMonth(role.endDate)}, ${elapsedTimeString(role.startDate, role.endDate)}`}
                    from={spanOf(role.startDate, role.endDate).x}
                    to={endOf(role)}
                    color={role.company.color}
                  />
                ))}
              {certified !== null && (
                <Row
                  href="#licenses-certifications"
                  name="AWS certification"
                  detail={`, ${formatMonth(certification.issued)}`}
                  from={certified}
                  to={certified}
                  color="var(--ink)"
                  points={[certified]}
                />
              )}
              {points.length > 0 && (
                <Row
                  href="#blog"
                  name="Articles"
                  detail={`, the latest ${points.length}`}
                  from={Math.min(...points)}
                  to={Math.min(...points)}
                  color="var(--ink)"
                  points={points}
                />
              )}
            </ol>
          </div>
        </div>
      </figure>
    </section>
  );
}

function endOf({ startDate, endDate }: Role) {
  const { x, width } = spanOf(startDate, endDate);
  return x + width;
}
