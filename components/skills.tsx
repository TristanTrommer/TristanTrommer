import Image from 'next/image';
import type { CSSProperties } from 'react';
import badge from '@/app/images/certifications/aws-certified-solutions-architect-associate.webp';
import { LIST_COLUMNS, Section } from '@/components/section';
import { certification } from '@/data/career';
import { formatMonth } from '@/helper/helper';

const skills: Record<string, string[]> = {
  Languages: ['Java', 'Kotlin', 'Scala', 'Python', 'TypeScript', 'JavaScript'],
  Backend: [
    'Spring Framework',
    'Cats Effect',
    'jOOQ',
    'Flask',
    'REST APIs',
    'JSON',
    'Message queues',
    'Apache Airflow',
    'OpenTelemetry',
    'PostgreSQL',
    'MySQL'
  ],
  Cloudflare: ['Workers', 'Containers', 'D1', 'R2', 'Queues', 'Email Service'],
  'Cloud and delivery': [
    'AWS',
    'Google Cloud',
    'Serverless computing',
    'Docker',
    'Kubernetes',
    'Continuous integration',
    'Continuous delivery',
    'Git',
    'GitHub',
    'GitLab'
  ],
  Frontend: ['Next.js', 'React', 'Tailwind CSS'],
  Engineering: [
    'System architecture',
    'Distributed systems',
    'System migration',
    'Code refactoring',
    'Functional programming',
    'Unit testing',
    'Integration testing',
    'Agile methodologies'
  ],
  Product: ['Product management', 'Product marketing']
};

export default function Skills() {
  return (
    <Section id="skills" title="Skills and certifications">
      {Object.entries(skills).map(([group, names]) => (
        <div key={group} className={`${LIST_COLUMNS} gap-y-1.5 py-[15px]`}>
          <h3 className="font-[650] type-wide">{group}</h3>
          <ul className="flex flex-wrap gap-x-6.5 gap-y-1 text-[clamp(1.05rem,1.5vw,1.28rem)] leading-normal">
            {names.map(name => (
              <li key={name} className="skill">
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div
        id="licenses-certifications"
        className="mt-6.5 flex gap-4.5 md:items-center md:gap-6.5"
      >
        <div
          data-tilt="26"
          className="w-23 flex-none perspective-[600px] md:w-31"
        >
          <div
            className="tilt tilt-cut"
            style={{ '--cut': `url(${badge.src})` } as CSSProperties}
          >
            <Image src={badge} alt="" width={124} height={124} />
          </div>
        </div>
        <div>
          <h3 className="text-[1.35rem] leading-tight font-[650]">
            {certification.title}
          </h3>
          <p className="mt-1 text-muted">
            {certification.issuer}
            <br />
            Issued {formatMonth(certification.issued)}, expires{' '}
            {formatMonth(certification.expires)}
          </p>
          <a
            href={certification.url}
            target="_blank"
            rel="noopener"
            className="mt-1 inline-block py-1.5 font-semibold text-action link"
          >
            View credential
          </a>
        </div>
      </div>
    </Section>
  );
}
