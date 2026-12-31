import About from '@/components/about';
import Blog from '@/components/blog';
import Contact from '@/components/contact';
import Experience from '@/components/experience';
import Hero from '@/components/hero';
import Motion from '@/components/motion';
import Projects from '@/components/projects';
import Skills from '@/components/skills';
import Trace from '@/components/trace';
import { rssJson } from '@/helper/rssJson';

// Drawn again once a day, for a new post and the months of what still lasts.
export const revalidate = 86400;

export default async function Page() {
  const feed = await rssJson();
  // The page that is out keeps its posts when Medium does not answer: a failed
  // refresh is thrown away and tried again. A build has no such page.
  if (
    !feed &&
    process.env.NODE_ENV === 'production' &&
    process.env.NEXT_PHASE !== 'phase-production-build'
  ) {
    throw new Error('The Medium feed could not be read');
  }
  const posts = feed?.items ?? [];
  const websiteStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Tristan Trommer',
    url: process.env.NEXT_PUBLIC_URL
  };

  return (
    <main className="home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteStructuredData)
        }}
      />
      <Motion />
      <Hero />
      <Trace posts={posts} />
      <About />
      <Experience />
      <Projects />
      <Blog posts={posts} />
      <Skills />
      <Contact />
    </main>
  );
}
