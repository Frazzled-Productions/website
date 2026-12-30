import Link from "next/link";
import { APPS, publishedGuides, type GuideApp } from "../lib/guides";

import { kitchen, supplies } from "../lib/affiliate-resources";
import { KitLink } from "./ResourceKit";

const kits = { "loop-year": supplies, "roast-conductor": kitchen, koinori: null };

export function AppGuidesList({ app }: { app: GuideApp }) {
  const kit = kits[app];
  return (
    <>
      <GuideLinks app={app} />
      {kit && <KitLink kit={kit} />}
    </>
  );
}

function GuideLinks({ app }: { app: GuideApp }) {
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
