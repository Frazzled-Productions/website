import type { Metadata } from "next";
import Link from "next/link";
import { TrackedLink } from "../components/TrackedLink";
import { CompanyDisclosure } from "../components/CompanyDisclosure";

export const metadata: Metadata = {
  title: "Fan projects",
  description:
    "Play Poké Memory, a free, unofficial memory game for Pokémon fans.",
  alternates: { canonical: "/fan-projects" },
  openGraph: {
    title: "Fan projects | Frazzled Productions",
    description:
      "Play Poké Memory, a free, unofficial memory game for Pokémon fans.",
    url: "/fan-projects",
  },
};

// Fan projects live here, away from the home page's donations section: Fraser's ruling of
// 14 Dec 2026 on website #119 (ops ADR 0002). This page must never show the donation button or link
// to the donation page.

export default function FanProjectsPage() {
  return (
    <main id="main-content" style={{ fontFamily: "var(--body)" }}>
      <header className="max-w-3xl mx-auto px-6 pt-10 pb-4">
        <Link
          href="/"
          className="text-xs tracking-widest uppercase transition-opacity hover:opacity-80"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          Frazzled Productions
        </Link>
      </header>

      <hr className="divider mx-6 md:mx-auto md:max-w-3xl" />

      <section className="max-w-3xl mx-auto px-6 py-24">
        <h1
          className="text-xs tracking-widest uppercase mb-8"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          Fan projects
        </h1>
        <p
          className="text-lg md:text-xl leading-relaxed mb-8"
          style={{ color: "var(--text-muted)" }}
        >
          These are unofficial projects. We’re not affiliated with the owners of
          the games, and they haven’t endorsed our work.
        </p>
        <TrackedLink
          href="https://pokememory.com"
          event="pokememory_click"
          className="project-card fan block p-8 rounded-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-2xl font-bold"
              style={{ fontFamily: "var(--display)", color: "var(--text)" }}
            >
              Poké Memory
            </h2>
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
            A free memory game for Pokémon fans. Test how much you remember about
            each Pokémon. The ones you find tricky come round more often.
          </p>
        </TrackedLink>
      </section>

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
