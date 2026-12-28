import { Klee_One } from "next/font/google";
import Link from "next/link";
import { CompanyDisclosure } from "../components/CompanyDisclosure";

// Shared frame for the Koinori pages on the studio site: product showcase, support,
// privacy policy, terms of use and guides. Uses the Kyoto Craft palette (Komorebi Light
// and Tsukimi Urushi Dark) with Fraunces display serif, Source Sans 3 body copy and
// Klee One for Japanese examples.
const klee = Klee_One({ variable: "--klee", weight: "600", preload: false });

export default function KoinoriLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div data-app="koinori" className={`${klee.variable}`}>
      <header className="max-w-4xl mx-auto px-6 pt-10 pb-4">
        <Link
          href="/"
          className="text-xs tracking-widest uppercase transition-opacity hover:opacity-80"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          Frazzled Productions
        </Link>
        <nav
          aria-label="Koinori"
          className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm"
          style={{ fontFamily: "var(--display)" }}
        >
          <Link href="/koinori" className="rc-nav-link">
            Koinori
          </Link>
          <Link href="/koinori/support" className="rc-nav-link">
            Support
          </Link>
          <Link href="/koinori/privacy" className="rc-nav-link">
            Privacy policy
          </Link>
          <Link href="/koinori/terms" className="rc-nav-link">
            Terms of use
          </Link>
          <a
            href="https://koinori.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="rc-nav-link"
          >
            Koinori waitlist
          </a>
        </nav>
      </header>

      <hr className="divider mx-6 md:mx-auto md:max-w-4xl" />

      <main id="main-content" className="max-w-4xl mx-auto px-6 py-14 md:py-16">
        {children}
      </main>

      <footer className="max-w-4xl mx-auto px-6 py-12 border-t border-[var(--line)]">
        <CompanyDisclosure>
          {" "}
          <Link href="/privacy" className="underline transition-opacity hover:opacity-80">
            Website privacy notice
          </Link>
        </CompanyDisclosure>
      </footer>
    </div>
  );
}
