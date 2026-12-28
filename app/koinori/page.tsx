import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AppGuidesList } from "../components/AppGuidesList";
import { serialiseJsonLd } from "../lib/json-ld";

const title = "Koinori";
const description =
  "Learn Japanese on iPhone with Koinori. Hear how pitch changes the meaning of a word, practise tactile flashcards and watch your koi pond grow.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/koinori" },
  openGraph: {
    title: "Koinori | Frazzled Productions",
    description,
    url: "/koinori",
    images: [
      {
        url: "/images/koinori/og-koinori.png",
        width: 1200,
        height: 630,
        alt: "Koinori for iPhone with the Kiln Seal icon and live app screenshots",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Koinori | Frazzled Productions",
    description,
    images: ["/images/koinori/og-koinori.png"],
  },
};

// Facts on this page come from the Koinori 1.0 release preparation and koinori.com.
// No prices, no competitor names and no premature App Store links while Koinori is on waitlist.

const screenshots = [
  {
    src: "/images/koinori/screenshot-today.webp",
    label: "Today",
    caption: "Daily review queue with the ceramic Gatekeeper and a 10-minute session dial.",
    alt: "Koinori Today screen on iPhone showing the ceramic Gatekeeper, a 10-minute session dial and a Review 10 button",
  },
  {
    src: "/images/koinori/screenshot-review.webp",
    label: "Review",
    caption: "Tactile washi flashcards with native audio replay and clear grading keys.",
    alt: "Koinori flashcard review screen on iPhone showing the hiragana character a, a Replay audio button, and Forgot and Got it keys",
  },
  {
    src: "/images/koinori/screenshot-pond.webp",
    label: "Pond",
    caption: "A living Kyoto waterfall pond where your koi shoal reflects steady study.",
    alt: "Koinori Pond screen on iPhone showing a paper-cut waterfall, torii gate, ceramic Gatekeeper, swimming koi and a pond water gauge",
  },
];

const features = [
  {
    title: "Can you hear the pitch?",
    body: "Listen to words that sound alike apart from where the voice drops, and train your ear before habits set in.",
  },
  {
    title: "Record and compare",
    body: "Record yourself saying the word. Koinori draws your pitch curve alongside the example so you can see where your voice rose or fell.",
  },
  {
    title: "Read with confidence",
    body: "Start with hiragana and katakana, then read graded Japanese stories with furigana hints that fade as you learn each word.",
  },
  {
    title: "A pond that remembers",
    body: "Spaced repetition brings words back right when they are about to slip, while your koi pond reflects your consistency without guilt.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Koinori",
    operatingSystem: "iOS, iPadOS",
    applicationCategory: "EducationApplication",
    url: "https://frazzledproductions.com/koinori",
    description,
    publisher: {
      "@type": "Organization",
      name: "Frazzled Productions",
      url: "https://frazzledproductions.com",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Frazzled Productions",
        item: "https://frazzledproductions.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Koinori",
        item: "https://frazzledproductions.com/koinori",
      },
    ],
  },
];

export default function KoinoriPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serialiseJsonLd(jsonLd) }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-8">
        <Image
          src="/images/koinori/kiln-seal-icon.webp"
          alt="Koinori Kiln Seal app icon"
          width={88}
          height={88}
          priority
          className="koinori-icon shrink-0"
        />
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1
              className="text-4xl md:text-5xl font-bold"
              style={{ fontFamily: "var(--display)", color: "var(--text)" }}
            >
              Koinori
            </h1>
            <span
              className="text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full border"
              style={{
                fontFamily: "var(--body)",
                color: "var(--accent)",
                borderColor: "var(--accent)",
              }}
            >
              Waitlist · v1.0.0
            </span>
          </div>
          <p className="text-sm font-medium" style={{ color: "var(--koi-text)" }}>
            Japanese pitch accent, tactile flashcards and a living koi pond for iPhone.
          </p>
        </div>
      </div>

      <p
        className="text-lg md:text-xl leading-relaxed mb-8"
        style={{ color: "var(--text-muted)" }}
      >
        In Japanese, the difference between rain and a sweet can be where your voice
        drops. Koinori is an iPhone course that helps you hear the difference,
        practise saying it yourself and build a daily reading habit alongside a
        rather pompous ceramic Gatekeeper.
      </p>

      <div className="flex flex-wrap items-center gap-4 mb-12">
        <a
          className="waitlist"
          href="https://koinori.com/?ref=studio-site"
          target="_blank"
          rel="noopener noreferrer"
        >
          Join the waitlist on koinori.com
        </a>
        <Link href="/koinori/support" className="rc-nav-link text-sm font-semibold underline">
          Support &amp; FAQ
        </Link>
        <Link href="/koinori/privacy" className="rc-nav-link text-sm font-semibold underline">
          Privacy policy
        </Link>
        <Link href="/koinori/terms" className="rc-nav-link text-sm font-semibold underline">
          Terms of use
        </Link>
      </div>

      <section aria-labelledby="koinori-screens-heading" className="mb-14">
        <h2
          id="koinori-screens-heading"
          className="text-xs font-bold tracking-widest uppercase mb-6"
          style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
        >
          Inside Koinori 1.0.0
        </h2>
        <div className="koinori-gallery">
          {screenshots.map((shot) => (
            <figure key={shot.label} className="koinori-shot project-card p-4">
              <div className="koinori-shot-frame">
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={480}
                  height={1043}
                  sizes="(max-width: 640px) 80vw, 240px"
                  className="w-full h-auto block"
                />
              </div>
              <figcaption className="mt-4">
                <strong
                  className="block text-base mb-1"
                  style={{ fontFamily: "var(--display)", color: "var(--text)" }}
                >
                  {shot.label}
                </strong>
                <span className="text-sm leading-relaxed block" style={{ color: "var(--text-muted)" }}>
                  {shot.caption}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <figure className="pitch project-card mb-12 p-6">
        <figcaption>Notice where the pitch drops</figcaption>
        <p><span lang="ja"><b>あ</b>め</span> Rain</p>
        <p><span lang="ja">あ<b>め</b></span> A sweet</p>
      </figure>

      <div className="grid gap-6 sm:grid-cols-2 mb-14">
        {features.map((feature) => (
          <div key={feature.title} className="project-card p-6 rounded-lg">
            <h2
              className="text-lg font-bold mb-2"
              style={{ fontFamily: "var(--display)", color: "var(--text)" }}
            >
              {feature.title}
            </h2>
            <p className="leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {feature.body}
            </p>
          </div>
        ))}
      </div>

      <div className="rc-prose project-card p-6 sm:p-8 mb-8">
        <h2 className="!mt-0">When can I try it?</h2>
        <p>
          Koinori 1.0.0 is in final preparation. Join the waitlist on{" "}
          <a
            href="https://koinori.com/?ref=studio-site"
            target="_blank"
            rel="noopener noreferrer"
          >
            koinori.com
          </a>{" "}
          and we will email you when it opens. You confirm your email address first and can
          unsubscribe at any time.
        </p>
        <p className="!mb-0">
          Need details on how your study data is handled? Read the{" "}
          <Link href="/koinori/privacy">Koinori privacy policy</Link>,{" "}
          <Link href="/koinori/terms">terms of use</Link> or{" "}
          <Link href="/koinori/support">support page</Link>.
        </p>
      </div>

      <AppGuidesList app="koinori" />
    </>
  );
}
