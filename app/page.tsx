import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SupportButton } from "./components/SupportButton";
import { CompanyDisclosure } from "./components/CompanyDisclosure";
import { serialiseJsonLd } from "./lib/json-ld";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const studioJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Frazzled Productions",
    legalName: "Frazzled Productions Ltd",
    url: "https://frazzledproductions.com",
    email: "hello@frazzledproductions.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "71-75 Shelton Street, Covent Garden",
      addressLocality: "London",
      postalCode: "WC2H 9JQ",
      addressCountry: "GB",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Frazzled Productions",
    url: "https://frazzledproductions.com",
  },
];

export default function Home() {
  // Donation mechanism (issue #7). The Ko-fi page URL lives in an env var, so the
  // Support section only renders once a destination is configured. This keeps a dead
  // link off the live site and lets it go live by setting the KOFI_URL repository
  // variable, which the deploy workflow passes to the build.
  const kofiUrl = process.env.KOFI_URL;

  return (
    <main id="main-content" className="studio">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serialiseJsonLd(studioJsonLd) }}
      />

      <header className="masthead max-w-4xl mx-auto px-6">
        <div className="flex flex-wrap justify-between items-center text-xs uppercase tracking-widest">
          <span>Independent software studio</span>
          <nav aria-label="Studio navigation" className="studio-nav flex flex-wrap items-center gap-x-5 gap-y-1">
            <a href="#apps" className="hover:underline">Apps</a>
            <a href="#legal" className="hover:underline">Support &amp; legal</a>
            <a href="#contact" className="hover:underline">Contact</a>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span>London, UK</span>
          </nav>
        </div>
        <h1>Frazzled<br />Productions</h1>
        <p>When do the roasties go in? We made an app for that.</p>
      </header>

      <hr className="divider mx-6 md:mx-auto md:max-w-4xl" />

      {/* About */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <h2
          className="text-xs tracking-widest uppercase mb-6"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          About
        </h2>
        <p
          className="text-lg md:text-xl leading-relaxed max-w-3xl"
          style={{ color: "var(--text-muted)" }}
        >
          We’re a small software studio in London. Currently shipping Roast Conductor on iPhone and iPad.
          Loop Year is available on iPhone too, and Koinori is our Japanese course in preparation for iPhone.
        </p>
      </section>

      <hr className="divider mx-6 md:mx-auto md:max-w-4xl" />

      {/* Projects */}
      <section id="apps" className="max-w-4xl mx-auto px-6 py-12">
        <h2
          className="text-xs tracking-widest uppercase mb-8"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          Projects
        </h2>

        {/* Roast Conductor */}
        <article data-brand="roast" className="project-card relative p-6 sm:p-8 rounded-lg">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <h3
              className="text-2xl font-bold"
              style={{ fontFamily: "var(--display)", color: "var(--text)" }}
            >
              <Link href="/roast-conductor" className="after:absolute after:inset-0 hover:underline">
                Roast Conductor
              </Link>
            </h3>
            <span
              className="text-xs font-semibold tracking-widest px-3 py-1 rounded-full border"
              style={{
                fontFamily: "var(--body)",
                color: "var(--accent)",
                borderColor: "var(--accent)",
              }}
            >
              Live
            </span>
          </div>
          <p style={{ color: "var(--text-muted)" }} className="leading-relaxed">
            An iPhone and iPad app that plans a Sunday roast backwards from when you want to eat.
            It’ll even spot when the beef and the Yorkshires need the oven at different temperatures.
          </p>
          <div className="roast-mini-strip mt-5 text-xs font-medium" aria-hidden="true">
            <span>13:00 Oven · Roasties</span>
            <span>13:35 Rest · Beef</span>
            <span>14:00 Serve</span>
          </div>
          <div className="relative z-10 mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <a
              href="https://apps.apple.com/app/id6821368790"
              className="font-semibold text-[var(--accent)] underline underline-offset-4 transition-colors hover:text-[var(--text)] hover:decoration-2"
            >
              Download on the App Store
            </a>
            <Link
              href="/roast-conductor/calculator"
              className="rc-nav-link font-medium underline underline-offset-4"
            >
              Timing calculator
            </Link>
            <Link
              href="/roast-conductor/kit"
              className="rc-nav-link font-medium underline underline-offset-4"
            >
              Kitchen kit
            </Link>
            <Link href="/roast-conductor/support" className="rc-nav-link hover:underline">
              Support
            </Link>
            <Link href="/roast-conductor/privacy" className="rc-nav-link hover:underline">
              Privacy
            </Link>
            <Link href="/roast-conductor/terms" className="rc-nav-link hover:underline">
              Terms
            </Link>
          </div>
        </article>

        {/* Loop Year */}
        <article data-brand="loop" className="project-card relative p-6 sm:p-8 rounded-lg mt-6">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <h3
              className="text-2xl font-bold"
              style={{ fontFamily: "var(--display)", color: "var(--text)" }}
            >
              <Link href="/loop-year" className="after:absolute after:inset-0 hover:underline">
                Loop Year
              </Link>
            </h3>
            <span
              className="text-xs font-semibold tracking-widest px-3 py-1 rounded-full border"
              style={{
                fontFamily: "var(--body)",
                color: "var(--accent)",
                borderColor: "var(--accent)",
              }}
            >
              Live
            </span>
          </div>
          <p style={{ color: "var(--text-muted)" }} className="leading-relaxed">
            Knitting or crocheting a temperature blanket? Loop Year checks the local weather
            and tells you which yarn to use for each row, even if you’re a fortnight behind.
          </p>
          <div className="yarn yarn-sm mt-5" aria-hidden="true" />
          <div className="relative z-10 mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <a
              href="https://apps.apple.com/app/id6821422004"
              className="font-semibold text-[var(--accent)] underline underline-offset-4 transition-colors hover:text-[var(--text)] hover:decoration-2"
            >
              Download on the App Store
            </a>
            <Link
              href="/loop-year/planner"
              className="rc-nav-link font-medium underline underline-offset-4"
            >
              Palette planner
            </Link>
            <Link
              href="/loop-year/supplies"
              className="rc-nav-link font-medium underline underline-offset-4"
            >
              Yarn &amp; supplies
            </Link>
            <Link href="/loop-year/support" className="rc-nav-link hover:underline">
              Support
            </Link>
            <Link href="/loop-year/privacy" className="rc-nav-link hover:underline">
              Privacy
            </Link>
            <Link href="/loop-year/terms" className="rc-nav-link hover:underline">
              Terms
            </Link>
          </div>
        </article>

        {/* Koinori is not out yet: the card goes to the waitlist on koinori.com (#113). A plain
            link, not TrackedLink: the privacy notice counts clicks on two links only. */}
        <div className="mt-6">
          <a
            data-brand="pond"
            href="https://koinori.com/?ref=studio-home"
            target="_blank"
            rel="noopener noreferrer"
            className="project-card block p-6 sm:p-8 rounded-lg"
          >
            <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
              <div className="flex items-center gap-4">
                <Image
                  src="/images/koinori/kiln-seal-icon.webp"
                  alt="Koinori Kiln Seal icon"
                  width={56}
                  height={56}
                  className="koinori-icon shrink-0"
                />
                <h3
                  className="text-2xl font-bold"
                  style={{ fontFamily: "var(--display)", color: "var(--text)" }}
                >
                  Koinori
                </h3>
              </div>
              <span
                className="text-xs font-semibold tracking-widest px-3 py-1 rounded-full border"
                style={{
                  fontFamily: "var(--body)",
                  color: "var(--accent)",
                  borderColor: "var(--accent)",
                }}
              >
                Waitlist
              </span>
            </div>
            <p style={{ color: "var(--text-muted)" }} className="leading-relaxed">
              A Japanese course for iPhone with pitch accent practice, tactile flashcards and a rather pompous dragon.
              Not out yet: join the waitlist.
            </p>
            <div className="home-koinori-strip mt-6">
              <div className="koinori-shot-frame">
                <Image
                  src="/images/koinori/screenshot-today.webp"
                  alt="Koinori Today screen preview"
                  width={180}
                  height={391}
                  sizes="(max-width: 640px) 28vw, 180px"
                  className="w-full h-auto block"
                />
              </div>
              <div className="koinori-shot-frame">
                <Image
                  src="/images/koinori/screenshot-review.webp"
                  alt="Koinori flashcard review preview"
                  width={180}
                  height={391}
                  sizes="(max-width: 640px) 28vw, 180px"
                  className="w-full h-auto block"
                />
              </div>
              <div className="koinori-shot-frame">
                <Image
                  src="/images/koinori/screenshot-pond.webp"
                  alt="Koinori koi pond preview"
                  width={180}
                  height={391}
                  sizes="(max-width: 640px) 28vw, 180px"
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </a>
          <div className="mt-3 px-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <Link
              href="/koinori"
              className="font-semibold text-[var(--accent)] underline underline-offset-4 transition-colors hover:text-[var(--text)] hover:decoration-2"
            >
              Explore Koinori 1.0.0
            </Link>
            <Link href="/koinori/support" className="rc-nav-link hover:underline">
              Support
            </Link>
            <Link href="/koinori/privacy" className="rc-nav-link hover:underline">
              Privacy
            </Link>
            <Link href="/koinori/terms" className="rc-nav-link hover:underline">
              Terms
            </Link>
          </div>
        </div>

        {/* Fan projects have their own page, away from the Ko-fi Support section (#119). */}
        <p className="mt-8" style={{ color: "var(--text-muted)" }}>
          We also make free{" "}
          <Link href="/fan-projects" className="underline underline-offset-4 transition-colors hover:text-[var(--text)]">
            fan projects
          </Link>
          .
        </p>
      </section>

      <hr className="divider mx-6 md:mx-auto md:max-w-4xl" />

      {/* Support & Legal directory */}
      <section id="legal" className="max-w-4xl mx-auto px-6 py-12">
        <h2
          className="text-xs tracking-widest uppercase mb-8"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          App support &amp; legal
        </h2>
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="project-card p-5 rounded-lg">
            <h3 className="text-base font-bold mb-3" style={{ fontFamily: "var(--display)", color: "var(--text)" }}>
              Roast Conductor
            </h3>
            <ul className="space-y-1.5 text-sm">
              <li><Link href="/roast-conductor" className="rc-nav-link hover:underline">App overview</Link></li>
              <li><Link href="/roast-conductor/support" className="rc-nav-link hover:underline">Support &amp; FAQ</Link></li>
              <li><Link href="/roast-conductor/privacy" className="rc-nav-link hover:underline">Privacy policy</Link></li>
              <li><Link href="/roast-conductor/terms" className="rc-nav-link hover:underline">Terms of use</Link></li>
            </ul>
          </div>
          <div className="project-card p-5 rounded-lg">
            <h3 className="text-base font-bold mb-3" style={{ fontFamily: "var(--display)", color: "var(--text)" }}>
              Loop Year
            </h3>
            <ul className="space-y-1.5 text-sm">
              <li><Link href="/loop-year" className="rc-nav-link hover:underline">App overview</Link></li>
              <li><Link href="/loop-year/support" className="rc-nav-link hover:underline">Support &amp; FAQ</Link></li>
              <li><Link href="/loop-year/privacy" className="rc-nav-link hover:underline">Privacy policy</Link></li>
              <li><Link href="/loop-year/terms" className="rc-nav-link hover:underline">Terms of use</Link></li>
            </ul>
          </div>
          <div className="project-card p-5 rounded-lg">
            <h3 className="text-base font-bold mb-3" style={{ fontFamily: "var(--display)", color: "var(--text)" }}>
              Koinori
            </h3>
            <ul className="space-y-1.5 text-sm">
              <li><Link href="/koinori" className="rc-nav-link hover:underline">App preview</Link></li>
              <li><Link href="/koinori/support" className="rc-nav-link hover:underline">Support &amp; FAQ</Link></li>
              <li><Link href="/koinori/privacy" className="rc-nav-link hover:underline">Privacy policy</Link></li>
              <li><Link href="/koinori/terms" className="rc-nav-link hover:underline">Terms of use</Link></li>
            </ul>
          </div>
        </div>
      </section>

      {kofiUrl && (
        <>
          <hr className="divider mx-6 md:mx-auto md:max-w-4xl" />

          {/* Support */}
          <section className="max-w-4xl mx-auto px-6 py-12">
            <h2
              className="text-xs tracking-widest uppercase mb-8"
              style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
            >
              Support
            </h2>
            <p
              className="text-lg md:text-xl leading-relaxed mb-8"
              style={{ color: "var(--text-muted)" }}
            >
              We pay the bills ourselves. If you’ve found one of our apps useful
              and fancy chipping in, you can do that here.
            </p>
            <SupportButton kofiUrl={kofiUrl} />
          </section>
        </>
      )}

      <hr className="divider mx-6 md:mx-auto md:max-w-4xl" />

      {/* Contact */}
      <section id="contact" className="max-w-4xl mx-auto px-6 py-12">
        <h2
          className="text-xs tracking-widest uppercase mb-8"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          Contact
        </h2>
        <a
          href="mailto:hello@frazzledproductions.com"
          className="break-words text-lg md:text-2xl font-medium transition-opacity hover:opacity-80"
          style={{ fontFamily: "var(--display)" }}
        >
          hello@frazzledproductions.com
        </a>
        <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>
          App support enquiries:{" "}
          <a
            href="mailto:support@frazzledproductions.com"
            className="underline underline-offset-4 transition-colors hover:text-[var(--text)]"
          >
            support@frazzledproductions.com
          </a>
        </p>
      </section>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-6 py-12 border-t border-[var(--line)]">
        <CompanyDisclosure>
          {" "}
          <Link href="/privacy" className="underline underline-offset-4 transition-colors hover:text-[var(--text)]">
            Privacy
          </Link>
        </CompanyDisclosure>
      </footer>

    </main>
  );
}
