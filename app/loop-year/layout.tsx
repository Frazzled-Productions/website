import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Link from "next/link";
import { AppFrame, CompanyDisclosure } from "../components/CompanyDisclosure";

// Shared frame for the Loop Year pages (product, planner, supplies, support, privacy, terms).
// App Store Connect links to support and privacy directly, so each page keeps one-click access
// to the rest of the section and the studio home page.
const bricolage = Bricolage_Grotesque({ variable: "--bricolage", subsets: ["latin"] });
const figtree = Figtree({ variable: "--figtree", subsets: ["latin"] });

const loopNav = (
  <>
    <Link href="/loop-year" className="rc-nav-link">Loop Year</Link>
    <Link href="/loop-year/planner" className="rc-nav-link">Palette planner</Link>
    <Link href="/loop-year/supplies" className="rc-nav-link">Yarn &amp; supplies</Link>
    <Link href="/loop-year/support" className="rc-nav-link">Support</Link>
    <Link href="/loop-year/privacy" className="rc-nav-link">Privacy policy</Link>
    <Link href="/loop-year/terms" className="rc-nav-link">Terms of use</Link>
  </>
);

export default function LoopYearLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AppFrame
      app="loop-year"
      fontClass={`${bricolage.variable} ${figtree.variable}`}
      footer={
        <footer>
          <CompanyDisclosure>
            {" "}
            <Link href="/privacy">Website privacy notice</Link>
          </CompanyDisclosure>
        </footer>
      }
      navLabel="Loop Year"
      nav={loopNav}
    >
      {children}
    </AppFrame>
  );
}
