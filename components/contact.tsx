'use client';

import { useTheme } from 'next-themes';
import { type FormEvent, useState } from 'react';
import Turnstile from 'react-turnstile';
import { email } from '@/actions/email';
import { COLUMNS } from '@/components/section';
import { profiles } from '@/data/profiles';

const ADDRESS = ['hi', 'tristantrommer.com'].join('@');

const FIELD =
  'mt-1.5 block w-full rounded-xl border border-muted/80 bg-surface px-4 py-3.5 font-normal transition-shadow focus:shadow-[0_0_0_5px_color-mix(in_oklab,var(--action)_20%,transparent)] focus:outline-hidden focus:border-action';

export default function Contact() {
  const { resolvedTheme } = useTheme();
  const [state, setState] = useState<'open' | 'sending' | 'sent' | 'failed'>(
    'open'
  );
  // Cloudflare's check loads with the first field used; a token works once, so
  // a failed message gets a new one.
  const [check, setCheck] = useState(0);

  const send = async (event: FormEvent<HTMLFormElement>) => {
    // Not the form's `action`: React empties the fields after one, also when
    // the message was not sent.
    event.preventDefault();
    const form = event.currentTarget;
    setState('sending');
    const { error } = await email(new FormData(form)).catch(() => ({
      error: true
    }));
    if (error) {
      setCheck(count => count + 1);
      setState('failed');
    } else {
      form.reset();
      setState('sent');
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="wrap flex min-h-svh flex-col justify-center pt-[clamp(110px,20svh,220px)] pb-15"
    >
      <h2 id="contact-title" data-shape="text" className="contact-title">
        Contact me
      </h2>
      <div className={`${COLUMNS} mt-[clamp(40px,8svh,90px)] gap-y-9`}>
        <div>
          <p>Use the form, or send me an email.</p>
          <a
            href={`mailto:${ADDRESS}`}
            className="inline-block py-1 font-semibold text-action link"
          >
            {ADDRESS}
          </a>
          <ul className="mt-5 text-[clamp(1.2rem,2vw,1.6rem)] font-[620] type-wide">
            {profiles.map(({ name, url }) => (
              <li key={name}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener"
                  className="inline-block py-1.5 link"
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <form
          onSubmit={send}
          onFocus={({ target }) => {
            // Not with the button: it would move from under the press.
            if (!(target instanceof HTMLButtonElement)) {
              setCheck(count => count || 1);
            }
          }}
          className="space-y-5"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="font-semibold">
              Name
              <input
                className={FIELD}
                name="name"
                type="text"
                autoComplete="name"
                required
              />
            </label>
            <label className="font-semibold">
              Email
              <input
                className={FIELD}
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </label>
          </div>
          <label className="block font-semibold">
            Message
            <textarea className={`${FIELD} min-h-44`} name="message" required />
          </label>
          {check > 0 && (
            <div className="min-h-[65px]">
              <Turnstile
                key={check}
                sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''}
                language="en"
                size="flexible"
                theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
              />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button
              type="submit"
              disabled={state === 'sending' || state === 'sent'}
              data-magnet
              className="button"
            >
              {state === 'sending'
                ? 'Sending…'
                : state === 'sent'
                  ? 'Sent'
                  : 'Send message'}
            </button>
            <p role="status" className="min-w-0 flex-1 basis-64">
              {state === 'sent' &&
                'Thanks for your message. I will get back to you soon.'}
              {state === 'failed' &&
                `Your message was not sent. Send it again, or write to ${ADDRESS}.`}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
