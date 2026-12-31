'use client';

import { useTheme } from 'next-themes';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { glide } from '@/helper/motion/effects';

const sections = [
  { name: 'Experience', id: 'experience' },
  { name: 'Projects', id: 'projects' },
  { name: 'Blog', id: 'blog' },
  { name: 'Skills', id: 'skills' },
  { name: 'Contact', id: 'contact' }
];

/** The last section whose top has passed the upper third, or the last at the page's end. */
function useSectionInView(pathname: string) {
  const [inView, setInView] = useState<string | null>(null);

  useEffect(() => {
    const read = () => {
      const page = document.documentElement;
      const atEnd =
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= page.scrollHeight - 2;
      const passed = sections.filter(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top !== undefined && (atEnd || top <= window.innerHeight * 0.34);
      });
      setInView(passed.at(-1)?.id ?? null);
    };

    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, [pathname]);

  return inView;
}

/** The new theme opens as a circle from the button that was pressed. */
function openFrom(button: HTMLElement, change: () => void) {
  if (
    !document.startViewTransition ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return change();
  }
  const box = button.getBoundingClientRect();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const far = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  );
  document
    .startViewTransition(() => flushSync(change))
    .ready.then(() =>
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0 at ${x}px ${y}px)`,
            `circle(${far}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 850,
          easing: 'cubic-bezier(0.3, 0, 0.1, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      )
    )
    // Skipped, as in a hidden tab: the theme has changed all the same.
    .catch(() => {});
}

export default function Header() {
  const pathname = usePathname();
  const inView = useSectionInView(pathname);
  const { resolvedTheme, setTheme } = useTheme();
  const list = useRef<HTMLUListElement>(null);
  const highlight = useRef<ReturnType<typeof glide>>(null);

  useEffect(() => {
    highlight.current = glide(list.current!);
    return () => highlight.current?.stop();
  }, []);
  useEffect(() => highlight.current?.settle(), [inView]);

  return (
    <header className="pointer-events-none sticky top-0 z-10">
      <div className="wrap flex h-16.5 items-center justify-between gap-4 md:h-21">
        {/* The home page has the name in its first line. */}
        {pathname !== '/' && (
          <Link
            href="/"
            className="pointer-events-auto hidden font-semibold tracking-tight type-wide md:block"
          >
            Tristan Trommer
          </Link>
        )}
        <div className="pointer-events-auto mx-auto flex items-center rounded-full bg-ground/80 p-1 backdrop-blur-lg backdrop-saturate-150 md:mr-0">
          <nav aria-label="Sections">
            <ul ref={list} data-glide className="relative flex">
              <li aria-hidden="true" className="glide rounded-full" />
              {sections.map(({ name, id }) => (
                <li
                  key={id}
                  data-glide-item
                  aria-current={inView === id ? 'location' : undefined}
                >
                  <Link
                    href={`/#${id}`}
                    aria-current={inView === id ? 'location' : undefined}
                    className="relative block rounded-full px-1.5 py-3 text-[0.9375rem] leading-5 type-narrow max-[359px]:px-1 max-[359px]:text-[0.8125rem] md:px-3.5 md:text-base"
                  >
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            onClick={({ currentTarget }) =>
              openFrom(currentTarget, () =>
                setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
              )
            }
            aria-label="Switch between light and dark"
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-tint"
          >
            <svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="size-5 transition-[rotate] duration-700 dark:rotate-180"
            >
              <circle
                cx="10"
                cy="10"
                r="8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
