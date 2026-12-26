import { SupportButton } from "./components/SupportButton";
import { CompanyDisclosure } from "./components/CompanyDisclosure";
import Link from "next/link";

export default function Home() {
  // Donation mechanism (issue #7). The Ko-fi page URL lives in an env var, so the
  // Support section only renders once a destination is configured. This keeps a dead
  // link off the live site and lets it go live by setting the KOFI_URL repository
  // variable, which the deploy workflow passes to the build.
  const kofiUrl = process.env.KOFI_URL;

  return (
    <main className="studio">
      <header className="masthead max-w-3xl mx-auto px-6">
        <div className="flex justify-between items-center text-xs uppercase tracking-widest">
          <span>Independent software studio</span>
          <span>London, UK</span>
        </div>
        <h1>Frazzled<br />Productions</h1>
        <p>Software for the fun of it.</p>
      </header>

      <hr className="divider mx-6 md:mx-auto md:max-w-3xl" />

      {/* About */}
      <section className="max-w-3xl mx-auto px-6 py-12">
        <h2
          className="text-xs tracking-widest uppercase mb-8"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          About
        </h2>
        <p
          className="text-lg md:text-xl leading-relaxed"
          style={{ color: "var(--text-muted)" }}
        >
          Frazzled Productions is an independent software studio based in London.
          We build digital products (apps, tools, and platforms) with a focus on
          craft and longevity. Currently shipping Roast Conductor on iPhone and
          iPad. Loop Year is available on iPhone.
        </p>
      </section>

      <hr className="divider mx-6 md:mx-auto md:max-w-3xl" />

      {/* Projects */}
      <section className="max-w-3xl mx-auto px-6 py-12">
        <h2
          className="text-xs tracking-widest uppercase mb-8"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          Projects
        </h2>
        <Link
          data-brand="roast"
          href="/roast-conductor"
          className="project-card block p-8 rounded-lg"
        >
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <h3
              className="text-2xl font-bold"
              style={{ fontFamily: "var(--display)", color: "var(--text)" }}
            >
              Roast Conductor
            </h3>
            <span
              className="text-xs tracking-widest px-3 py-1 rounded-full border"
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
            An iPhone and iPad app that plans a Sunday roast or Christmas dinner
            backwards from the time you want to eat, with one-oven clash warnings and
            alarms that ring through silent mode.
          </p>
        </Link>
        <article data-brand="loop" className="project-card relative p-8 rounded-lg mt-6">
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
              className="text-xs tracking-widest px-3 py-1 rounded-full border"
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
            An iPhone companion for crochet and knitted temperature blankets that
            looks up each day&apos;s weather and tells you which colour tonight&apos;s
            row should be.
          </p>
          <a
            href="https://apps.apple.com/app/id6821422004"
            className="relative inline-block mt-4 font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Download on the App Store
          </a>
        </article>

        {/* Koinori is not out yet: the card goes to the waitlist on koinori.com (#113). A plain
            link, not TrackedLink: the privacy notice counts clicks on two links only. */}
        <a
          data-brand="pond"
          href="https://koinori.com/?ref=studio-home"
          target="_blank"
          rel="noopener noreferrer"
          className="project-card block p-8 rounded-lg mt-6"
        >
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <h3
              className="text-2xl font-bold"
              style={{ fontFamily: "var(--display)", color: "var(--text)" }}
            >
              Koinori
            </h3>
            <span
              className="text-xs tracking-widest px-3 py-1 rounded-full border"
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
            A Japanese course for iPhone that hears your pitch accent: say a word and
            it draws your pitch over a reference. Not out yet: join the waitlist.
          </p>
        </a>

        {/* Fan projects have their own page, away from the Ko-fi Support section (#119). */}
        <p className="mt-8" style={{ color: "var(--text-muted)" }}>
          We also make free fan projects. See{" "}
          <Link href="/fan-projects" className="underline transition-opacity hover:opacity-80">
            fan projects
          </Link>
          .
        </p>
      </section>

      {kofiUrl && (
        <>
          <hr className="divider mx-6 md:mx-auto md:max-w-3xl" />

          {/* Support */}
          <section className="max-w-3xl mx-auto px-6 py-12">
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
              Frazzled Productions is independent and self-funded. If something we
              have made brightened your day, you can chip in to help cover running
              costs and keep us building. Entirely optional, with no perks or strings.
            </p>
            <SupportButton kofiUrl={kofiUrl} />
          </section>
        </>
      )}

      <hr className="divider mx-6 md:mx-auto md:max-w-3xl" />

      {/* Contact */}
      <section className="max-w-3xl mx-auto px-6 py-12">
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
      </section>

      {/* Footer */}
      <footer className="max-w-3xl mx-auto px-6 py-12 border-t border-[var(--line)]">
        <CompanyDisclosure>
          {" "}
          <Link href="/privacy" className="underline transition-opacity hover:opacity-80">
            Privacy
          </Link>
        </CompanyDisclosure>
      </footer>

    </main>
  );
}
