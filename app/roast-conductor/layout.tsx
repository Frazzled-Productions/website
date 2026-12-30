import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { CompanyDisclosure } from "../components/CompanyDisclosure";

// Shared frame for the Roast Conductor pages (product, support, privacy). App Store
// Connect links to the support and privacy pages directly, so each one needs a way
// back to the others and to the studio home page.
const plus = Plus_Jakarta_Sans({ variable: "--plus", subsets: ["latin"] });

export default function RoastConductorLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div data-app="roast-conductor" className={`${plus.variable}`}>
      <header className="max-w-3xl mx-auto px-6 pt-10 pb-4">
        <Link
          href="/"
          className="text-xs tracking-widest uppercase transition-opacity hover:opacity-80"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          Frazzled Productions
        </Link>
        <nav
          aria-label="Roast Conductor"
          className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm"
          style={{ fontFamily: "var(--display)" }}
        >
          <Link href="/roast-conductor" className="rc-nav-link">Roast Conductor</Link>
          <Link href="/roast-conductor/calculator" className="rc-nav-link">Timing calculator</Link>
          <Link href="/roast-conductor/kit" className="rc-nav-link">Kitchen kit</Link>
          <Link href="/roast-conductor/support" className="rc-nav-link">Support</Link>
          <Link href="/roast-conductor/privacy" className="rc-nav-link">Privacy policy</Link>
          <Link href="/roast-conductor/terms" className="rc-nav-link">Terms of use</Link>
        </nav>
      </header>

      <hr className="divider mx-6 md:mx-auto md:max-w-3xl" />

      <main id="main-content" className="max-w-3xl mx-auto px-6 py-16">{children}</main>

      <footer className="max-w-3xl mx-auto px-6 py-12 border-t border-[var(--line)]">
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
