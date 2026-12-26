import type { Metadata } from "next";
import { AppGuidesList } from "../components/AppGuidesList";

export const metadata: Metadata = {
  title: "Koinori",
  description:
    "Koinori is a Japanese course for iPhone that records you, draws your pitch over a reference and marks each mora that went the other way. Not out yet: join the waitlist.",
};

// Facts on this page come from the Koinori 1.0 App Store listing draft (out/listings/koinori.md,
// 13 Dec 2026) and the waitlist site (koinori-web). No prices, no competitor names and no claims
// about other apps. The app is not on the App Store yet, so the badge is plain text and the
// only call to action is the waitlist on koinori.com.

const features = [
  {
    title: "Pitch you can see",
    body: "Say a word and Koinori draws your pitch over a reference, marking each mora that went the other way, so you see what differs rather than a pass or fail.",
  },
  {
    title: "Ear first",
    body: "Minimal pairs, words that differ only in pitch, train your ear to hear the drop before you try to say it.",
  },
  {
    title: "One course",
    body: "Kana, beginner lessons, kanji, graded stories with furigana and spaced-repetition reviews, with pitch training inside the same course.",
  },
  {
    title: "Honest progress",
    body: "Your progress is a pond of koi. Each one turns gold only when you genuinely know what it stands for. Streaks never move a koi. There is only one dragon.",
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
          Coming to the App Store
        </span>
      </div>
      <p
        className="text-lg md:text-xl leading-relaxed mb-12"
        style={{ color: "var(--text-muted)" }}
      >
        A Japanese course for iPhone that takes pitch accent seriously. It records you,
        draws your pitch over a reference and marks each mora that went the other way,
        inside one course from kana to graded reading.
      </p>

      <figure className="pitch project-card mb-10 p-6">
        <figcaption>Listen for the drop</figcaption>
        <p><span lang="ja"><b>あ</b>め</span> Rain</p>
        <p><span lang="ja">あ<b>め</b></span> Sweet</p>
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
        <h2>Not out yet</h2>
        <p>
          Koinori is still being built. Join the waitlist to hear when it’s ready.
          You confirm by email first and can unsubscribe at any time.
        </p>
        <a className="waitlist" href="https://koinori.com/?ref=studio-site">
          Join the waitlist
        </a>
      </div>

      <AppGuidesList app="koinori" />
    </>
  );
}
