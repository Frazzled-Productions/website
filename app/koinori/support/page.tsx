import type { Metadata } from "next";
import Link from "next/link";

const title = "Koinori support";
const description =
  "Help with Koinori for iPhone and iPad: pitch accent practice, iCloud sync, the optional AI tutor, restoring purchases and joining the waitlist.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/koinori/support" },
  openGraph: {
    title,
    description,
    url: "/koinori/support",
    images: [
      {
        url: "/images/koinori/og-koinori.png",
        width: 1200,
        height: 630,
        alt: "Koinori for iPhone with the Kiln Seal icon and live app previews",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/koinori/og-koinori.png"],
  },
};

const koinoriEmail = "hello@koinori.com";
const studioSupportEmail = "support@frazzledproductions.com";

export default function KoinoriSupportPage() {
  return (
    <article className="rc-prose">
      <h1
        className="text-4xl md:text-5xl font-bold mb-6"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        Koinori support
      </h1>
      <p className="text-lg">
        Koinori is a Japanese course for iPhone and iPad built around pitch
        accent listening, tactile flashcards, graded reading with furigana and a
        living koi pond that tracks your recall.
      </p>
      <p>
        Need help with Koinori or the waitlist? Email{" "}
        <a href={`mailto:${koinoriEmail}`}>{koinoriEmail}</a> (or{" "}
        <a href={`mailto:${studioSupportEmail}`}>{studioSupportEmail}</a>).
        Including your iPhone or iPad model and iOS version helps us answer
        faster.
      </p>

      <h2>Frequently asked questions</h2>

      <h3>How do I get access to Koinori?</h3>
      <p>
        Koinori is currently in preparation for its 1.0 release. Join the
        waitlist at{" "}
        <a
          href="https://koinori.com/?ref=studio-support"
          target="_blank"
          rel="noopener noreferrer"
        >
          koinori.com
        </a>{" "}
        and we will email you when it opens. You confirm your address first and
        can unsubscribe in one click at any time.
      </p>

      <h3>Where are my flashcards and study progress kept?</h3>
      <p>
        Your flashcards, review logs, reading progress and settings stay on your
        iPhone or iPad. If you turn on iCloud sync, Apple&apos;s CloudKit syncs
        them privately across your own devices signed in to the same Apple
        Account. No Koinori account is required and your learning data never
        passes through our servers. See the{" "}
        <Link href="/koinori/privacy">Koinori privacy policy</Link> (and{" "}
        <a
          href="https://koinori.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          koinori.com/privacy
        </a>
        ) for full details.
      </p>

      <h3>How does the optional AI tutor work?</h3>
      <p>
        The AI tutor is switched off by default. No tutor messages or cloud
        tutor requests leave your device until you read the consent screen and
        opt in, and tutor traffic stops when you turn it off in Settings under{" "}
        <strong>Tutor</strong>. On supported devices with Apple Intelligence,
        the tutor can answer on-device without sending tutor messages over the
        network; in cloud mode, messages are relayed through our EU proxy to
        Anthropic without storing conversation content on our server or using
        messages for model training. Our proxy keeps only an anonymous install
        code, Apple app attestation, daily message and text-volume counts,
        allowance-limit records and a brief one-way hashed network address for
        abuse prevention. See the{" "}
        <Link href="/koinori/privacy">Koinori privacy policy</Link> for full
        details.
      </p>

      <h3>How do I restore purchases or manage a subscription?</h3>
      <p>
        Open <strong>Settings</strong> in Koinori and choose{" "}
        <strong>Restore purchases</strong> while signed in with the same Apple
        Account you used to buy. Subscriptions and renewals are managed directly
        in iOS under <strong>Settings &gt; Apple Account &gt; Subscriptions</strong>,
        and refund requests go through Apple&apos;s{" "}
        <a
          href="https://reportaproblem.apple.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Report a Problem
        </a>{" "}
        page.
      </p>

      <h3>Why does Koinori ask for microphone access?</h3>
      <p>
        Koinori asks for microphone permission only when you choose to record
        your own pronunciation for pitch comparison or use voice input with the
        tutor. You can study flashcards, listening exercises and graded reading
        without granting microphone access.
      </p>

      <h3>How do I reset or delete my study data?</h3>
      <p>
        Inside Koinori&apos;s Settings you can reset scheduling or erase your
        local cards and review history. Deleting the app removes local data; to
        clear synced copies too, remove Koinori&apos;s data in iOS iCloud
        Settings.
      </p>

      <h2>Contact and legal</h2>
      <p>
        Email <a href={`mailto:${koinoriEmail}`}>{koinoriEmail}</a> for Koinori
        questions. Koinori is made by Frazzled Productions Ltd, an independent
        software studio in London. Read the{" "}
        <Link href="/koinori/privacy">Koinori privacy policy</Link> and{" "}
        <Link href="/koinori/terms">Koinori terms of use</Link>.
      </p>
    </article>
  );
}
