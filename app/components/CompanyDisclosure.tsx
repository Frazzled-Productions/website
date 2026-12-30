import type { ReactNode } from "react";
import Link from "next/link";

/**
 * Statutory trading disclosure (Companies Act 2006 and the Company, LLP and Business
 * (Names and Trading Disclosures) Regulations 2015): registered name, part of the UK
 * where the company is registered, company number and registered office.
 *
 * Single source of truth for every footer on the site, mirroring poke-memory's
 * components/CompanyDisclosure.tsx. `children` is appended after the disclosure, for
 * example the home page's Privacy link.
 */

/** Company number as a constant so it is written down once. */
export const COMPANY_NUMBER = "17258540";

export function CompanyDisclosure({ children }: { children?: ReactNode }) {
  return (
    <p
      className="disclosure text-xs leading-relaxed"
      style={{ color: "#575B66" }}
    >
      Frazzled Productions Ltd, registered in England and Wales, company number{" "}
      {COMPANY_NUMBER}. Registered office: 71-75 Shelton Street, Covent Garden,
      London, WC2H 9JQ.
      {children}
    </p>
  );
}

export function AppFrame({
  app,
  fontClass,
  navLabel,
  nav,
  footer,
  children,
}: {
  app: "roast-conductor" | "loop-year" | "koinori";
  fontClass: string;
  navLabel: string;
  nav: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div data-app={app} className={fontClass}>
      <header className="app-topbar max-w-4xl mx-auto px-6 pt-6 pb-2">
        <Link href="/" className="app-brand-crumb">
          Frazzled Productions
        </Link>
        <nav aria-label={navLabel} className="app-nav mt-1">
          {nav}
        </nav>
      </header>
      <main id="main-content" className="app-main">{children}</main>
      {footer}
    </div>
  );
}
