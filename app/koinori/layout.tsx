import { Nunito, Klee_One } from "next/font/google";
import Link from "next/link";
import { CompanyDisclosure } from "../components/CompanyDisclosure";

// Shared frame for the Koinori pages on the studio site: the short product page and its
// guides. Koinori's own site (koinori.com) holds the waitlist and the app's privacy policy, so
// the navigation here links there rather than duplicating them.
const nunito = Nunito({ variable: "--nunito", subsets: ["latin"] });
const klee = Klee_One({ variable: "--klee", weight: "600", preload: false });

export default function KoinoriLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div data-app="koinori" className={`${nunito.variable} ${klee.variable}`}>
      <header className="max-w-3xl mx-auto px-6 pt-10 pb-4">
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
          <a href="https://koinori.com/" className="rc-nav-link">
            Koinori waitlist
          </a>
        </nav>
      </header>

      <hr className="divider mx-6 md:mx-auto md:max-w-3xl" />

      <main className="max-w-3xl mx-auto px-6 py-16">{children}</main>

      <footer className="max-w-3xl mx-auto px-6 py-12 border-t border-[var(--line)]">
        <CompanyDisclosure />
      </footer>
    </div>
  );
}
