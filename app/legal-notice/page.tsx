import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Legal Notice',
  description: 'Legal Notice',
  robots: {
    index: false
  }
};

export default function Page() {
  const encodedEmail = ['hi', 'tristantrommer.com'];

  return (
    <main className="wrap">
      <section
        className="max-w-[72ch] pt-10 leading-relaxed wrap-break-word lg:pt-20"
        id="legal-notice"
      >
        <h1 className="mb-10 text-4xl font-bold tracking-tight type-wide lg:text-6xl">
          Legal Notice
        </h1>

        <h2 className="mt-12 mb-4 text-2xl font-semibold">
          Information pursuant to Section 5 DDG
        </h2>
        <address className="mb-4 not-italic">
          Tristan Trommer
          <br />
          Emsdettener Str. 10
          <br />
          c/o POSTFLEX PFX-722-080
          <br />
          48268 Greven
          <br />
          Germany
        </address>
        <p className="mb-2">
          <strong>Represented by:</strong> Tristan Trommer
        </p>
        <p className="mb-8">
          <strong>Email:</strong>{' '}
          <Link href={`mailto:${encodedEmail[0]}@${encodedEmail[1]}`}>
            {`${encodedEmail[0]}@${encodedEmail[1]}`}
          </Link>
        </p>

        <h2 className="mt-12 mb-4 text-2xl font-semibold">
          Responsible for the content in accordance with § 18 para. 2 MStV
        </h2>
        <address className="mb-8 not-italic">
          Tristan Trommer
          <br />
          Emsdettener Str. 10
          <br />
          c/o POSTFLEX PFX-722-080
          <br />
          48268 Greven
          <br />
          Germany
        </address>

        <h2 className="mt-12 mb-4 text-2xl font-semibold">
          Consumer dispute resolution / Universal arbitration board
        </h2>
        <p className="mb-8">
          We do not participate in dispute resolution proceedings before a
          consumer arbitration board and are not obliged to do so.
        </p>

        <h2 className="mt-12 mb-4 text-2xl font-semibold">Disclaimer</h2>

        <h3 className="mt-8 mb-2 text-xl font-semibold">
          Liability for content
        </h3>
        <p className="mb-4">
          The content of our pages has been compiled with the utmost care.
          However, we cannot guarantee that the content is accurate, complete,
          or up to date. As a service provider, we are responsible for our own
          content on these pages in accordance with § 7 para. 1 DDG (German
          Telemedia Act) under general law. However, according to §§ 8 to 10
          DDG, we as a service provider are not obliged to monitor transmitted
          or stored third-party information or to investigate circumstances that
          indicate illegal activity. Obligations to remove or block the use of
          information in accordance with general laws remain unaffected by this.
          However, liability in this regard is only possible from the time we
          become aware of a specific legal violation. If we become aware of such
          legal violations, we will remove this content immediately.
        </p>

        <h3 className="mt-8 mb-2 text-xl font-semibold">Liability for links</h3>
        <p className="mb-4">
          Our website contains links to external third-party websites over whose
          content we have no influence. Therefore, we cannot accept any
          liability for this external content. The respective provider or
          operator of the linked pages is always responsible for their content.
          The linked pages were checked for possible legal violations at the
          time of linking. No illegal content was found at the time of linking.
          However, permanent monitoring of the content of the linked pages is
          not reasonable without concrete evidence of a violation of the law. If
          we become aware of any violations of the law, we will remove such
          links immediately.
        </p>

        <h3 className="mt-8 mb-2 text-xl font-semibold">Copyright</h3>
        <p className="mb-4">
          The content and works on these pages created by the site operators are
          subject to German copyright law. The reproduction, editing,
          distribution, and any kind of use outside the limits of copyright law
          require the written consent of the respective author or creator.
          Downloads and copies of this site are only permitted for private,
          non-commercial use. Insofar as the content on this site was not
          created by the operator, the copyrights of third parties are
          respected. In particular, third-party content is identified as such.
          Should you nevertheless become aware of a copyright infringement,
          please inform us accordingly. If we become aware of any infringements,
          we will remove such content immediately.
        </p>

        <h3 className="mt-8 mb-2 text-xl font-semibold">
          Social media profiles
        </h3>
        <p className="mb-8">
          This legal notice also applies to the following social media profiles:
          <br />
          LinkedIn:{' '}
          <Link href="https://linkedin.com/in/tristantrommer" target="_blank">
            https://linkedin.com/in/tristantrommer
          </Link>
          <br />
          Medium:{' '}
          <Link href="https://medium.com/@tristantrommer" target="_blank">
            https://medium.com/@tristantrommer
          </Link>
          <br />
          GitHub:{' '}
          <Link href="https://github.com/tristantrommer" target="_blank">
            https://github.com/tristantrommer
          </Link>
        </p>
      </section>
    </main>
  );
}
