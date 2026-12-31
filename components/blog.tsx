import { LIST_COLUMNS, Section } from '@/components/section';
import { type IRSSItem, openingOf } from '@/helper/rssJson';

const MEDIUM = 'https://medium.com/@tristantrommer';
const SHOWN = 6;

export default function Blog({ posts }: { posts: IRSSItem[] }) {
  return (
    <Section id="blog" title="Blog">
      {posts.length > 0 && (
        <div data-glide className="relative -mx-5">
          <span aria-hidden="true" className="glide rounded-[18px]" />
          {posts.slice(0, SHOWN).map(post => (
            <article
              key={post.id}
              data-glide-item
              className={`group relative ${LIST_COLUMNS} gap-y-1 px-5 py-5.5`}
            >
              <time
                dateTime={new Date(post.published).toISOString()}
                className="text-muted"
              >
                {new Date(post.published).toLocaleDateString('en', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                  timeZone: 'UTC'
                })}
              </time>
              <div>
                <h3 className="text-[clamp(1.2rem,2.1vw,1.75rem)] leading-tight font-[620] tracking-[-0.018em] transition-[translate] duration-500 ease-out group-hover:translate-x-2">
                  {/* The whole row opens the post. */}
                  <a
                    href={post.link.split('?')[0]}
                    target="_blank"
                    rel="noopener"
                    className="after:absolute after:inset-0 after:rounded-[18px]"
                  >
                    {post.title}
                  </a>
                </h3>
                <p className="mt-1.5 line-clamp-3 max-w-[70ch] text-pretty text-muted">
                  {openingOf(post.content)}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="mt-5">
        {posts.length === 0 && 'I write about engineering on Medium. '}
        <a
          href={MEDIUM}
          target="_blank"
          rel="noopener"
          className="inline-block py-2 font-semibold text-action link"
        >
          All articles on Medium
        </a>
      </p>
    </Section>
  );
}
