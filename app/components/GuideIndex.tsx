import Link from "next/link";
import { APPS, formatGuideDate, type Guide, type GuideApp } from "../lib/guides";

// The guide index for one app, shared by /roast-conductor/guides and /loop-year/guides.
// The page itself returns a 404 when there is nothing published, so this always has guides.
export function GuideIndex({ app, guides }: { app: GuideApp; guides: Guide[] }) {
  const { name, path } = APPS[app];
  return (
    <div className="rc-prose">
      <h1
        className="text-4xl md:text-5xl font-bold mb-6"
        style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--text)" }}
      >
        {name} guides
      </h1>
      <p className="text-lg">
        Practical guides from the makers of <Link href={path}>{name}</Link>, with the sources
        for every figure.
      </p>
      <ul style={{ listStyle: "none", paddingLeft: 0 }}>
        {guides.map((guide) => (
          <li key={guide.slug} className="mt-8">
            <h2 style={{ marginTop: 0, marginBottom: "0.5rem" }}>
              <Link href={guide.route}>{guide.title}</Link>
            </h2>
            <p style={{ marginBottom: "0.25rem" }}>{guide.description}</p>
            <p className="text-sm">
              Updated <time dateTime={guide.updated}>{formatGuideDate(guide.updated)}</time>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
