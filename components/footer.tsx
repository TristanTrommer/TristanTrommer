import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="relative z-1 wrap flex flex-wrap gap-x-6 gap-y-1 pt-10 pb-8 text-muted">
      <Link href="/legal-notice" className="py-2 hover:text-ink">
        Legal Notice
      </Link>
      <Link href="/privacy-policy" className="py-2 hover:text-ink">
        Privacy Policy
      </Link>
      <Link href="/cookie-policy" className="py-2 hover:text-ink">
        Cookie Policy
      </Link>
    </footer>
  );
}
