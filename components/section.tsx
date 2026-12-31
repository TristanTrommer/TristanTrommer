import type { ReactNode } from 'react';

/** A line and what there is to say about it. */
export const COLUMNS =
  'grid gap-x-[clamp(24px,4vw,64px)] md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]';

/** The same for lists, whose first column is only a word or a date. */
export const LIST_COLUMNS =
  'grid gap-x-[clamp(20px,3vw,48px)] md:grid-cols-[minmax(0,1fr)_minmax(0,3.4fr)]';

export const ENTRY_TITLE =
  'text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.15] font-[650] type-wide';

export function Section({
  id,
  title,
  children
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="wrap pt-[clamp(90px,17svh,190px)]"
    >
      <h2
        id={`${id}-title`}
        className="section-title mb-[clamp(36px,7svh,76px)]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
