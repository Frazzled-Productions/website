import Link from "next/link";
import { kitForApp } from "../lib/affiliate-resources";
import {
  APPS,
  appStoreUrl,
  formatGuideDate,
  guideJsonLd,
  waitlistUrl,
  type Guide,
} from "../lib/guides";
import { serialiseJsonLd } from "../lib/json-ld";
import { KitCallout } from "./ResourceKit";

// One guide page, shared by the [slug] guide routes of every app section.
// Rendered at build: the guide was read from content/ by app/lib/guides.ts, whose renderer
// escapes any raw HTML, so the body is our own markdown turned into plain elements.
export function GuideArticle({ guide }: { guide: Guide }) {
  const app = APPS[guide.app];
  const kit = kitForApp(guide.app);
  const storeUrl = appStoreUrl(guide.app, guide.campaign);
  const joinUrl = waitlistUrl(guide.app, guide.campaign);
  return (
    <article className="rc-prose max-w-3xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serialiseJsonLd(guideJsonLd(guide)),
        }}
      />
      <p
        className="text-xs font-bold tracking-widest uppercase mb-3"
        style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
      >
        <Link href={`${app.path}/guides`} style={{ color: "inherit", textDecoration: "none" }}>
          {app.name} guides
        </Link>
      </p>
      <h1
        className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        {guide.title}
      </h1>
      <p className="text-sm pb-6 mb-8 border-b border-[var(--line)]">
        Updated <time dateTime={guide.updated}>{formatGuideDate(guide.updated)}</time>
      </p>

      <div dangerouslySetInnerHTML={{ __html: guide.html }} />

      {kit && <KitCallout kit={kit} compact />}

      <aside className="project-card p-6 my-12">
        <h2 style={{ marginTop: 0 }}>{app.name}</h2>
        <p>
          <Link href={app.path}>More about {app.name}</Link>, the app we make.
        </p>
        {storeUrl ? (
          <p className="!mb-0">
            <a href={storeUrl}>Get {app.name} on the App Store</a>
          </p>
        ) : joinUrl ? (
          <p className="!mb-0">
            Not out yet. <a href={joinUrl}>Join the {app.name} waitlist</a> to hear when it is.
          </p>
        ) : (
          <p className="!mb-0">Coming to the App Store.</p>
        )}
      </aside>

      {guide.sources.length > 0 && (
        <>
          <h2>Sources</h2>
          <ul>
            {guide.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url}>{source.title}</a>, checked{" "}
                <time dateTime={source.checked}>{formatGuideDate(source.checked)}</time>
              </li>
            ))}
          </ul>
        </>
      )}

      <p>
        <Link href={`${app.path}/guides`}>All {app.name} guides</Link>
      </p>
    </article>
  );
}
