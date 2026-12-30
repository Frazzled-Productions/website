import { Klee_One } from "next/font/google";
import Link from "next/link";
import { AppFrame, CompanyDisclosure } from "../components/CompanyDisclosure";

// Shared frame for the Koinori pages on the studio site: product showcase, support,
// privacy policy, terms of use and guides. Uses the Kyoto Craft palette (Komorebi Light
// and Tsukimi Urushi Dark) with Fraunces display serif, Source Sans 3 body copy and
// Klee One for Japanese examples.
const klee = Klee_One({ variable: "--klee", weight: "600", preload: false });

const koinoriNav = (
  <>
    <Link href="/koinori" className="rc-nav-link">Koinori</Link>
    <Link href="/koinori/support" className="rc-nav-link">Support</Link>
    <Link href="/koinori/privacy" className="rc-nav-link">Privacy policy</Link>
    <Link href="/koinori/terms" className="rc-nav-link">Terms of use</Link>
    <a
      href="https://koinori.com/"
      target="_blank"
      rel="noopener noreferrer"
      className="rc-nav-link"
    >
      Koinori waitlist
    </a>
  </>
);

export default function KoinoriLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AppFrame
      app="koinori"
      fontClass={klee.variable}
      navLabel="Koinori"
      nav={koinoriNav}
      footer={
        <footer>
          <CompanyDisclosure>
            {" "}
            <Link href="/privacy">Website privacy notice</Link>
          </CompanyDisclosure>
        </footer>
      }
    >
      {children}
    </AppFrame>
  );
}
