import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { AppFrame, CompanyDisclosure } from "../components/CompanyDisclosure";

// Shared frame for the Roast Conductor pages (product, calculator, kit, support, privacy, terms).
// App Store Connect links to support and privacy directly, so each page keeps one-click access
// to the rest of the section and the studio home page.
const plus = Plus_Jakarta_Sans({ variable: "--plus", subsets: ["latin"] });

const roastNav = (
  <>
    <Link href="/roast-conductor" className="rc-nav-link">Roast Conductor</Link>
    <Link href="/roast-conductor/calculator" className="rc-nav-link">Timing calculator</Link>
    <Link href="/roast-conductor/kit" className="rc-nav-link">Kitchen kit</Link>
    <Link href="/roast-conductor/support" className="rc-nav-link">Support</Link>
    <Link href="/roast-conductor/privacy" className="rc-nav-link">Privacy policy</Link>
    <Link href="/roast-conductor/terms" className="rc-nav-link">Terms of use</Link>
  </>
);

export default function RoastConductorLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AppFrame
      app="roast-conductor"
      fontClass={plus.variable}
      footer={
        <footer>
          <CompanyDisclosure>
            {" "}
            <Link href="/privacy">Website privacy notice</Link>
          </CompanyDisclosure>
        </footer>
      }
      navLabel="Roast Conductor"
      nav={roastNav}
    >
      {children}
    </AppFrame>
  );
}
