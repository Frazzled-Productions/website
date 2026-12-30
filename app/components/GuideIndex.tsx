import Link from "next/link";
import { kitForApp } from "../lib/affiliate-resources";
import { APPS, formatGuideDate, type Guide, type GuideApp } from "../lib/guides";
import { KitCallout } from "./ResourceKit";

// The guide index for one app, shared by every app section's /guides page.
// The page itself returns a 404 when there is nothing published, so this always has guides.
export function GuideIndex({ app, guides }: { app: GuideApp; guides: Guide[] }) {
  const { name, path } = APPS[app];
  const kit = kitForApp(app);
  return (
    <div className="rc-prose max-w-3xl">
      <h1
        className="text-4xl md:text-5xl font-bold tracking-tight mb-5"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        {name} guides
      </h1>
      <p className="text-lg">
        Practical guides from the makers of <Link href={path}>{name}</Link>, with the sources
        for every figure.
      </p>
      {kit && <KitCallout kit={kit} compact />}
      <ul style={{ listStyle: "none", paddingLeft: 0 }} className="border-t border-[var(--line)] mt-8">
        {guides.map((guide) => (
          <li key={guide.slug} className="py-6 border-b border-[var(--line)] !mb-0">
            <h2 style={{ marginTop: 0, marginBottom: "0.45rem" }}>
              <Link href={guide.route}>{guide.title}</Link>
            </h2>
            <p style={{ marginBottom: "0.35rem" }}>{guide.description}</p>
            <p className="text-sm !mb-0">
              Updated <time dateTime={guide.updated}>{formatGuideDate(guide.updated)}</time>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
