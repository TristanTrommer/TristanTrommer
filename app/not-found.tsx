import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Not Found',
  description: 'Not Found',
  openGraph: {
    title: 'Not Found',
    description: 'Not Found'
  }
};

export default function NotFound() {
  return (
    <main className="wrap min-h-[60vh] pt-16 lg:pt-28">
      <h1 className="text-4xl font-bold tracking-tight type-wide lg:text-6xl">
        This page does not exist
      </h1>
      <p className="mt-6 text-lg">
        <Link href="/" className="font-medium text-action link">
          Go to the home page
        </Link>
      </p>
    </main>
  );
}
