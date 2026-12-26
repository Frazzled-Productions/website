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
        <p>When do the roasties go in? We made an app for that.</p>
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
          We’re a small software studio in London. Currently shipping Roast Conductor on iPhone and iPad.
          Loop Year is available on iPhone too.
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
            An iPhone and iPad app that plans a Sunday roast backwards from when you want to eat.
            It’ll even spot when the beef and the Yorkshires need the oven at different temperatures.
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
            Knitting or crocheting a temperature blanket? Loop Year checks the local weather
            and tells you which yarn to use for each row, even if you’re a fortnight behind.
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
            A Japanese course for iPhone with pitch accent practice and a rather pompous dragon.
            Not out yet: join the waitlist.
          </p>
        </a>

        {/* Fan projects have their own page, away from the Ko-fi Support section (#119). */}
        <p className="mt-8" style={{ color: "var(--text-muted)" }}>
          We also make free{" "}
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
              We pay the bills ourselves. If you’ve found one of our apps useful
              and fancy chipping in, you can do that here.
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
