import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Blog from '@/components/blog';
import type { IRSSItem } from '@/helper/rssJson';

const post = (item: Partial<IRSSItem>): IRSSItem => ({
  id: 'https://medium.com/p/1',
  title: 'Living Without Transactions on Cloudflare D1',
  description: '',
  link: 'https://medium.com/@tristantrommer/living-without-transactions?source=rss',
  author: 'Tristan Trommer',
  published: Date.UTC(2026, 9, 14, 12),
  created: Date.UTC(2026, 9, 14, 12),
  categories: [],
  content: '<p>Text</p>',
  enclosures: [],
  ...item
});

describe('Blog', () => {
  it('lists a post with its date and opening, linked without tracking', () => {
    render(<Blog posts={[post({})]} />);

    expect(
      screen.getByRole('link', {
        name: 'Living Without Transactions on Cloudflare D1'
      })
    ).toHaveAttribute(
      'href',
      'https://medium.com/@tristantrommer/living-without-transactions'
    );
    expect(screen.getByText('October 14, 2026')).toBeInTheDocument();
    expect(screen.getByText('Text')).toBeInTheDocument();
  });

  it('shows the latest six and leads to the rest', () => {
    render(
      <Blog
        posts={Array.from({ length: 9 }, (_, i) =>
          post({ id: `${i}`, title: `Post ${i + 1}` })
        )}
      />
    );

    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6);
    expect(
      screen.getByRole('link', { name: 'All articles on Medium' })
    ).toHaveAttribute('href', 'https://medium.com/@tristantrommer');
  });

  it('still leads to Medium when the feed could not be read', () => {
    render(<Blog posts={[]} />);

    expect(screen.queryByRole('heading', { level: 3 })).toBeNull();
    expect(
      screen.getByRole('link', { name: 'All articles on Medium' })
    ).toBeInTheDocument();
  });
});
