import Link from "next/link";
import { CompanyDisclosure } from "../components/CompanyDisclosure";

// Shared frame for the Koinori pages on the studio site: the short product page and its
// guides. Koinori's own site (koinori.com) holds the waitlist and the app's privacy policy, so
// the navigation here links there rather than duplicating them. Reuses the Roast Conductor
// page styles (rc-nav-link, rc-prose) so the app pages look alike.
export default function KoinoriLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div style={{ fontFamily: "var(--font-inter)" }}>
      <header className="max-w-3xl mx-auto px-6 pt-10 pb-4">
        <Link
          href="/"
          className="text-xs tracking-widest uppercase transition-opacity hover:opacity-80"
          style={{ fontFamily: "var(--font-orbitron)", color: "var(--pink)" }}
        >
          Frazzled Productions
        </Link>
        <nav
          aria-label="Koinori"
          className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          <Link href="/koinori" className="rc-nav-link">
            Koinori
          </Link>
          <a href="https://koinori.com/" className="rc-nav-link">
            Koinori waitlist
          </a>
        </nav>
      </header>

      <hr className="divider mx-6 md:mx-auto md:max-w-3xl" />

      <main className="max-w-3xl mx-auto px-6 py-16">{children}</main>

      <footer className="max-w-3xl mx-auto px-6 py-12 border-t border-[#7b2fff]/20">
        <CompanyDisclosure />
      </footer>
    </div>
  );
}
