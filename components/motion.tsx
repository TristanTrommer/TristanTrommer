'use client';

import { useLayoutEffect, useRef } from 'react';

/** What moves on the home page. It loads after the page, which stands without it. */
export default function Motion() {
  const host = useRef<HTMLDivElement>(null);

  // A layout effect stops before its elements leave the page, not after.
  useLayoutEffect(() => {
    let stop: (() => void) | undefined;
    let left = false;
    void import('@/helper/motion').then(({ startMotion }) => {
      if (!left) stop = startMotion(host.current!);
    });
    return () => {
      left = true;
      stop?.();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className="particles" />;
}
