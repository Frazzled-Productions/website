import type { ReactNode } from "react";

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
      className="text-xs leading-relaxed"
      // 6.5:1 on --bg (#12001f), above WCAG AA's 4.5:1 for small text; the old 50% purple was
      // about 1.7:1 (#69). tests/footer-contrast.test.ts checks it.
      style={{ color: "#9d7cff" }}
    >
      Frazzled Productions Ltd, registered in England and Wales, company number{" "}
      {COMPANY_NUMBER}. Registered office: 71-75 Shelton Street, Covent Garden,
      London, WC2H 9JQ.
      {children}
    </p>
  );
}
