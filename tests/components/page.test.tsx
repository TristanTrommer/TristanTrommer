import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/email', () => ({ email: vi.fn() }));
vi.mock('next/navigation', () => ({ usePathname: () => '/' }));

import Page from '@/app/page';
import Header from '@/components/header';

const FEED = readFileSync(
  path.resolve(import.meta.dirname, '../fixtures/medium-feed.xml'),
  'utf8'
);

const renderPage = async () => {
  const page = await Page();
  return render(
    <>
      <Header />
      {page}
    </>
  );
};

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(FEED))
  );
});

describe('the home page', () => {
  it('has a place for every link that points into it', async () => {
    const { container } = await renderPage();
    const targets = [...container.querySelectorAll('a')]
      .map(link => link.getAttribute('href')!)
      .filter(href => /^\/?#/.test(href))
      .map(href => href.split('#')[1]);

    expect(targets).toContain('zalando-apprenticeship');
    for (const id of targets) {
      expect(document.getElementById(id), id).not.toBeNull();
    }
  });

  it('draws every role once as a row of the trace', async () => {
    await renderPage();
    const rows = within(screen.getByRole('figure')).getAllByRole('link');

    expect(rows.map(row => row.getAttribute('href'))).toEqual([
      '#zalando-apprenticeship',
      '#vesselx-intern',
      '#zalando-junior-software-engineer',
      '#zalando-software-engineer',
      '#eventassets-founder',
      '#licenses-certifications',
      '#blog'
    ]);
  });

  it('leaves out the number of a year that has just begun', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(Date.UTC(2027, 0, 1)));
    await renderPage();
    vi.useRealTimers();

    expect(screen.getByText('2026')).toBeInTheDocument();
    expect(screen.queryByText('2027')).toBeNull();
  });

  it('keeps the page that is out when a refresh finds no feed', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('Too many requests', { status: 429 }))
    );
    vi.stubEnv('NODE_ENV', 'production');

    await expect(Page()).rejects.toThrow('The Medium feed could not be read');

    vi.stubEnv('NEXT_PHASE', 'phase-production-build');
    await expect(Page()).resolves.toBeDefined();
  });

  it('stands without the feed', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      })
    );
    await renderPage();

    expect(
      within(screen.getByRole('figure')).queryByRole('link', {
        name: /Articles/
      })
    ).toBeNull();
    expect(
      screen.getByRole('link', { name: 'All articles on Medium' })
    ).toBeInTheDocument();
  });

  it('marks the section one reads in the header', async () => {
    const { container } = await renderPage();
    const tops: Record<string, number> = {
      experience: -900,
      projects: 100,
      blog: 2000,
      skills: 3000,
      contact: 4000
    };
    for (const [id, top] of Object.entries(tops)) {
      vi.spyOn(
        container.querySelector(`#${id}`)!,
        'getBoundingClientRect'
      ).mockReturnValue({ top } as DOMRect);
    }
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });

    expect(
      within(screen.getByRole('navigation'))
        .getAllByRole('link')
        .filter(link => link.hasAttribute('aria-current'))
        .map(link => link.textContent)
    ).toEqual(['Projects']);
  });
});
