import Image from 'next/image';
import type { CSSProperties } from 'react';
import portrait from '@/app/images/tristantrommer.webp';
import { profiles } from '@/data/profiles';

const NAME = ['Tristan', 'Trommer'];

export default function Hero() {
  return (
    <section className="hero wrap">
      <div data-shape="face" className="face">
        <Image
          src={portrait}
          alt="Portrait of Tristan Trommer"
          width={512}
          height={512}
          priority
        />
      </div>
      <h1>
        <span className="sr-only">{NAME.join(' ')}</span>
        {NAME.map((line, row) => (
          <span key={line} aria-hidden="true" className="block">
            {[...line].map((letter, i) => (
              <i
                key={i}
                data-letter
                style={{ '--i': row * NAME[0].length + i } as CSSProperties}
              >
                {letter}
              </i>
            ))}
          </span>
        ))}
      </h1>
      <p className="hero-rise mt-[clamp(20px,3.4svh,36px)] text-[clamp(1.1rem,1.55vw,1.35rem)] text-pretty">
        Software Engineer at Zalando and founder of EventAssets.
      </p>
      <div className="hero-rise mt-[clamp(20px,3.6svh,38px)] flex flex-wrap items-center gap-x-7 gap-y-3 [--delay:0.9s]">
        <a
          href="#contact"
          data-magnet
          className="button max-md:w-full max-md:text-center"
        >
          Contact me
        </a>
        {profiles.map(({ name, url }) => (
          <a
            key={name}
            href={url}
            target="_blank"
            rel="noopener"
            className="py-2.5 font-medium link"
          >
            {name}
          </a>
        ))}
      </div>
    </section>
  );
}
