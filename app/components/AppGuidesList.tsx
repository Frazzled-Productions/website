import Link from "next/link";
import { APPS, publishedGuides, type GuideApp } from "../lib/guides";

// The "Guides" section at the foot of an app's product page. Read from content/ at build;
// renders nothing while the app has no published guide, so the page is unchanged until then.
export function AppGuidesList({ app }: { app: GuideApp }) {
  const guides = publishedGuides(app);
  if (guides.length === 0) return null;
  const { path } = APPS[app];
  return (
    <div className="rc-prose">
      <h2>Guides</h2>
      <ul>
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link href={guide.route}>{guide.title}</Link>
          </li>
        ))}
      </ul>
      <p>
        <Link href={`${path}/guides`}>All guides</Link>
      </p>
    </div>
  );
}
