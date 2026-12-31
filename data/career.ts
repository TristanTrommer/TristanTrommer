import type { StaticImageData } from 'next/image';
import eventassetsLogo from '@/app/images/experience/eventassets.webp';
import vesselxLogo from '@/app/images/experience/vesselx.webp';
import zalandoLogo from '@/app/images/experience/zalando.webp';

export interface Company {
  name: string;
  logo: StaticImageData;
  /** The company's own colour, the same wherever its time is drawn. */
  color: string;
  location: string;
}

export interface Role {
  /** The address of the role on the page, which its bar in the trace opens. */
  id: string;
  company: Company;
  title: string;
  employmentType: string;
  locationType: 'On-site' | 'Hybrid' | 'Remote';
  /** Word for word what LinkedIn says. */
  bullets: string[];
  startDate: Date;
  endDate: Date | 'Present';
}

const companies = {
  zalando: {
    name: 'Zalando',
    logo: zalandoLogo,
    color: 'var(--zalando)',
    location: 'Berlin, Germany'
  },
  eventassets: {
    name: 'EventAssets',
    logo: eventassetsLogo,
    color: 'var(--eventassets)',
    location: 'Berlin, Germany'
  },
  vesselx: {
    name: 'Vessel X',
    logo: vesselxLogo,
    color: 'var(--vesselx)',
    location: 'İzmir, Türkiye'
  }
} satisfies Record<string, Company>;

/** Newest first, the full-time job before the company beside it. */
export const roles: Role[] = [
  {
    id: 'zalando-software-engineer',
    company: companies.zalando,
    title: 'Software Engineer',
    employmentType: 'Full-time',
    locationType: 'Hybrid',
    startDate: new Date(Date.UTC(2025, 5)),
    endDate: 'Present',
    bullets: [
      'Authored the comprehensive technical design documents and infrastructure roadmap to migrate an 88,000-line core Scala/Cats Effect microservice to Kotlin and Spring Boot 4.x on JDK 25. Designed a zero-downtime Strangler Fig strategy leveraging traffic shadowing, feature-flagging, and automated "Double EXCEPT" SQL reconciliation for real-time data parity across 6 planned rollout waves.',
      "Achieved the team's highest delivery throughput (120 Jira tickets resolved, 218 Story Points, ~165 merged PRs in 12 months), driving core platform roadmap features with high autonomy and zero production regressions.",
      'Designed and deployed a real-time event-driven consumer processing high-concurrency event streams to synchronize distributed platform databases, establishing a single source of truth and eliminating 100% (77 → 0) of data discrepancies.',
      'Spearheaded the end-to-end modernization of legacy backend services from Java 8 to Java 21, updating Scala/SBT dependencies and enabling features previously blocked by outdated frameworks.',
      'Independently planned and executed the full migration of team orchestration pipelines to modern managed Apache Airflow (MWAA v3), handling IAM access policies, DAG refactoring, and legacy environment decommissioning.',
      'Redesigned platform exception workflows, reducing average manual operational touches per issue from 2.4 to 1.8, cutting support ticket volume by 26%, and protecting profit margins by reducing NMV loss by 4%.',
      'Designed and shipped an end-to-end task queue architecture (data models, database adapters, routing, and processing logic) across 9 pull requests to automate complex merchant compliance processes.',
      'Conducted 100+ instructive code reviews per cycle, anchored onboarding for new hires, and organized a 6–7 hour hands-on AI Adoption Workshop covering Model Context Protocol (MCP) servers and RAG to embed AI tooling into daily engineering workflows.'
    ]
  },
  {
    id: 'eventassets-founder',
    company: companies.eventassets,
    title: 'Founder',
    employmentType: 'Self-employed',
    locationType: 'Remote',
    startDate: new Date(Date.UTC(2025, 9)),
    endDate: 'Present',
    bullets: [
      'Built and bootstrapped a high-performance event-management and media platform end to end (a web app, native iOS and Android apps, and an MCP server for AI assistants), growing to more than 400 events, 12,000 guest photos and videos, and 1,000 guestbook entries with zero infrastructure downtime while owning product design, architecture, localization, and payment flows.',
      'Shipped native iOS and Android apps with Expo and React Native from one TypeScript monorepo, sharing the typed API client, data layer, validation, and translations with the Next.js web app.',
      'Built a remote MCP server with OAuth sign-in that lets Claude, ChatGPT, Gemini CLI, Cursor, and other AI assistants manage events, guests, RSVPs, seating, agendas, and budgets by chat.',
      'Architected a Cloudflare R2 media engine with dynamic edge resizing and WebP/AVIF transcoding, enabling sub-second guest photo uploads while reducing egress and bandwidth costs.',
      'Designed and executed a manual Cloudflare D1 database-sharding strategy, scaling capacity from 10 GB to 500 GB, with room for millions of media-metadata records, at sub-50 ms global API responses.',
      'Deployed a full-stack serverless platform of six Cloudflare Workers with Hono, Next.js, Stripe, and Cloudflare Queues (emails, ZIP downloads, and push notifications), localized in 17 languages.'
    ]
  },
  {
    id: 'zalando-junior-software-engineer',
    company: companies.zalando,
    title: 'Junior Software Engineer',
    employmentType: 'Full-time',
    locationType: 'Hybrid',
    startDate: new Date(Date.UTC(2024, 6)),
    endDate: new Date(Date.UTC(2025, 4)),
    bullets: [
      'Transitioned from a Java background to production-grade Scala in under 3 months, becoming a primary maintainer for high-throughput partner-facing APIs.',
      'Engineered backend steering capabilities that expanded platform coverage to 96.5% of total Gross Merchandise Value (GMV) and ~80% of Connected Retail GMV.',
      'Authored critical features directly inside external team microservices written in Scala, unblocking cross-department product rollouts under tight deadlines.',
      'Optimized execution efficiency across legacy data pipelines and microservices while reducing logging verbosity, directly lowering cloud resource usage.',
      'Modernized partner notification systems by integrating with centralized communication APIs, improving operational transparency and cutting support inquiries.'
    ]
  },
  {
    id: 'vesselx-intern',
    company: companies.vesselx,
    title: 'Intern',
    employmentType: 'Internship',
    locationType: 'Hybrid',
    startDate: new Date(Date.UTC(2023, 5)),
    endDate: new Date(Date.UTC(2023, 7)),
    bullets: [
      'Engineered a serverless backend on GCP (Python, PostgreSQL) to process real-time telemetry and device communications for an autonomous marine vessel.',
      'Built low-latency data pipelines and REST endpoints capable of reliable data synchronization under unstable network conditions.'
    ]
  },
  {
    id: 'zalando-apprenticeship',
    company: companies.zalando,
    title: 'Junior Software Engineer',
    employmentType: 'Apprenticeship',
    locationType: 'Hybrid',
    startDate: new Date(Date.UTC(2021, 7)),
    endDate: new Date(Date.UTC(2024, 5)),
    bullets: [
      'Developed and maintained microservices, REST APIs, and internal tools in Java and Kotlin, adhering to strict code quality, testing, and version control standards.',
      'Refactored critical platform components and supported smooth migrations away from legacy services, reducing technical debt and enhancing system maintainability.',
      'Participated across the full software development lifecycle in agile cross-functional teams, leveraging CI/CD workflows, automated testing, and active code reviews.'
    ]
  }
];

export const certification = {
  title: 'AWS Certified Solutions Architect – Associate',
  issuer: 'Amazon Web Services (AWS)',
  issued: new Date(Date.UTC(2026, 7)),
  expires: new Date(Date.UTC(2029, 7)),
  url: 'https://www.credly.com/badges/8273890b-08ad-4a4a-8633-6cb80b7cf031/public_url'
};
