import Image, { type StaticImageData } from 'next/image';
import eventassetsImage from '@/app/images/projects/eventassets.webp';
import { COLUMNS, ENTRY_TITLE, Section } from '@/components/section';

interface Project {
  title: string;
  image?: StaticImageData;
  period: string;
  description: string;
  link: { name: string; url: string };
}

const projects: Project[] = [
  {
    title: 'EventAssets',
    image: eventassetsImage,
    period: 'Since October 2025',
    description:
      'A high-performance, full-stack serverless event-media platform with more than 400 events, 12,000 guest photos and videos, and 1,000 guestbook entries in 17 languages. It spans a Next.js web app, native iOS and Android apps, and an MCP server that lets AI assistants manage events by chat, built with Hono, Stripe, and six Cloudflare Workers. It includes a custom Cloudflare R2 media engine with dynamic edge image optimization and manual Cloudflare D1 sharding with capacity scaled from 10 GB to 500 GB, delivering sub-50 ms global API latency.',
    link: { name: 'eventassets.com', url: 'https://eventassets.com' }
  },
  {
    title: 'This website',
    period: 'December 2026',
    description:
      'A high-performance personal portfolio and engineering blog deployed globally at the edge on Cloudflare Workers. Engineered with TypeScript, Next.js, and Tailwind CSS to achieve zero cold starts, fluid UI interactions, and sub-100ms page load times worldwide.',
    link: {
      name: 'Source code on GitHub',
      url: 'https://github.com/tristantrommer/tristantrommer'
    }
  }
];

export default function Projects() {
  return (
    <Section id="projects" title="Projects">
      {projects.map(({ title, image, period, description, link }) => (
        <article
          key={title}
          className="mt-[clamp(40px,7svh,76px)] first-of-type:mt-0"
        >
          {image && (
            <div data-shape="ring" className="scene">
              <div data-tilt="7" className="scene-stand">
                <div className="tilt overflow-clip rounded-[20px]">
                  <Image
                    src={image}
                    alt={`The home page of ${title}`}
                    width={1696}
                    height={900}
                    sizes="(min-width: 1200px) 1040px, 90vw"
                    className="h-auto w-full"
                  />
                </div>
              </div>
            </div>
          )}
          <div className={`${COLUMNS} gap-y-3`}>
            <div>
              <h3 className={ENTRY_TITLE}>{title}</h3>
              <p className="mt-1 text-muted">{period}</p>
              <a
                href={link.url}
                target="_blank"
                rel="noopener"
                className="mt-2 inline-block py-1 font-semibold text-action link"
              >
                {link.name}
              </a>
            </div>
            <p className="max-w-[68ch] text-pretty">{description}</p>
          </div>
        </article>
      ))}
    </Section>
  );
}
