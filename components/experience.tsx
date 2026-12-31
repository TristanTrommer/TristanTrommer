import Image from 'next/image';
import type { CSSProperties } from 'react';
import { COLUMNS, ENTRY_TITLE, Section } from '@/components/section';
import { type Role, roles } from '@/data/career';
import { elapsedTimeString, formatMonth } from '@/helper/helper';

function RoleEntry({ role }: { role: Role }) {
  const { id, company, title, bullets, startDate, endDate } = role;
  const [first, ...more] = bullets;

  return (
    <article
      id={id}
      className={`role ${COLUMNS} gap-y-3.5 pb-[clamp(56px,9svh,104px)]`}
      style={{ '--color': company.color } as CSSProperties}
    >
      <div className="relative">
        <span aria-hidden="true" data-node className="role-node" />
        <div className="md:sticky md:top-26">
          <h3 className={ENTRY_TITLE}>{title}</h3>
          <p className="mt-3 mb-1 flex items-center gap-2.5 font-semibold">
            <Image
              src={company.logo}
              alt=""
              width={26}
              height={26}
              className="size-6.5 rounded-md object-contain"
            />
            {company.name}
          </p>
          <p className="text-muted">
            {formatMonth(startDate)} – {formatMonth(endDate)} (
            {elapsedTimeString(startDate, endDate)})
            <br />
            {role.employmentType}, {role.locationType.toLowerCase()}
            <br />
            {company.location}
          </p>
        </div>
      </div>
      <div className="max-w-[68ch] text-pretty">
        <p>{first}</p>
        {more.length > 0 && (
          <details className="group">
            <summary className="inline-block cursor-pointer list-none py-3 font-semibold text-action hover:underline hover:underline-offset-4 [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Show {more.length} more</span>
              <span className="hidden group-open:inline">Show less</span>
            </summary>
            <ul className="space-y-4 pt-2">
              {more.map(bullet => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </article>
  );
}

export default function Experience() {
  return (
    <Section id="experience" title="Experience">
      <div className="roles">
        <span aria-hidden="true" data-shape="spine" className="roles-line" />
        {roles.map(role => (
          <RoleEntry key={role.id} role={role} />
        ))}
      </div>
    </Section>
  );
}
