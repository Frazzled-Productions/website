import type { Metadata } from "next";
import { AppGuidesList } from "../components/AppGuidesList";

export const metadata: Metadata = {
  title: "Koinori",
  description:
    "Learn Japanese on iPhone with Koinori. Hear how pitch changes the meaning of a word and compare your pronunciation with a recording.",
};

// Facts on this page come from the Koinori 1.0 App Store listing draft (out/listings/koinori.md,
// 13 Dec 2026) and the waitlist site (koinori-web). No prices, no competitor names and no claims
// about other apps. The app is not on the App Store yet, so the badge is plain text and the
// only call to action is the waitlist on koinori.com.

const features = [
  {
    title: "Can you hear it?",
    body: "Listen to two words that sound alike apart from their pitch. Try picking out which one you heard.",
  },
  {
    title: "Have a go yourself",
    body: "Record yourself saying the word. Koinori draws your pitch over the example so you can see where your voice went up or down.",
  },
  {
    title: "Learning to read",
    body: "Start with hiragana and katakana. As you learn kanji, you can read short stories with little hints above the characters to help with pronunciation.",
  },
  {
    title: "What needs another go?",
    body: "Words come back for review at intervals. You can see how you’re getting on by watching the koi in your pond.",
  },
];

export default function KoinoriPage() {
  return (
    <>
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <h1
          className="text-4xl md:text-5xl font-bold"
          style={{ fontFamily: "var(--display)", color: "var(--text)" }}
        >
          Koinori
        </h1>
        <span
          className="text-xs tracking-widest px-3 py-1 rounded-full border"
          style={{
            fontFamily: "var(--body)",
            color: "var(--accent)",
            borderColor: "var(--accent)",
          }}
        >
          In development
        </span>
      </div>
      <p
        className="text-lg md:text-xl leading-relaxed mb-12"
        style={{ color: "var(--text-muted)" }}
      >
        In Japanese, the difference between rain and a sweet can be where your voice
        drops. Koinori is an iPhone course that lets you hear the difference and
        practise saying it yourself. There’s also a rather pompous dragon.
      </p>

      <figure className="pitch project-card mb-10 p-6">
        <figcaption>Notice where the pitch drops</figcaption>
        <p><span lang="ja"><b>あ</b>め</span> Rain</p>
        <p><span lang="ja">あ<b>め</b></span> A sweet</p>
      </figure>

      <div className="grid gap-6 sm:grid-cols-2 mb-16">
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

      <div className="rc-prose">
        <h2>When can I try it?</h2>
        <p>
          We’ll email you when Koinori is ready.
          You’ll need to confirm your email address first. You can unsubscribe at any time.
        </p>
        <a className="waitlist" href="https://koinori.com/?ref=studio-site">
          Join the waitlist
        </a>
      </div>

      <AppGuidesList app="koinori" />
    </>
  );
}
