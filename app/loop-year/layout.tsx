import Link from "next/link";
import { CompanyDisclosure } from "../components/CompanyDisclosure";

// Shared frame for the Loop Year pages (product, support, privacy, terms). App Store Connect
// links to support and privacy directly, so each one needs a way back to the other and to the studio home
// page. Reuses the Roast Conductor
// page styles (rc-nav-link, rc-prose) so the app pages look alike.
export default function LoopYearLayout({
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
          aria-label="Loop Year"
          className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          <Link href="/loop-year" className="rc-nav-link">
            Loop Year
          </Link>
          <Link href="/loop-year/support" className="rc-nav-link">
            Loop Year support
          </Link>
          <Link href="/loop-year/privacy" className="rc-nav-link">
            Loop Year privacy policy
          </Link>
          <Link href="/loop-year/terms" className="rc-nav-link">
            Loop Year terms
          </Link>
        </nav>
      </header>

      <hr className="divider mx-6 md:mx-auto md:max-w-3xl" />

      <main className="max-w-3xl mx-auto px-6 py-16">{children}</main>

      <footer className="max-w-3xl mx-auto px-6 py-12 border-t border-[#7b2fff]/20">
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
