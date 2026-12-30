import type { Metadata } from "next";
import Link from "next/link";
import type { Kit } from "../lib/affiliate-resources";

export function kitMetadata(kit: Kit): Metadata {
  return {
    title: kit.title,
    description: kit.description,
    alternates: { canonical: kit.path },
    openGraph: { title: kit.title, description: kit.description, url: kit.path },
  };
}

export function KitLink({ kit }: { kit: Kit }) {
  return (
    <p className="rc-prose mb-10">
      <Link href={kit.path}>{kit.title}</Link>
    </p>
  );
}

export function ResourceKit({ kit }: { kit: Kit }) {
  const links = kit.items.flatMap((item) => item.links);
  const paid = links.some((link) => link.paid);
  const associate = links.some((link) => link.paid && (link.shop === "UK" || link.shop === "US"));
  return (
    <div className="rc-prose">
      <h1 className="text-4xl md:text-5xl font-bold mb-6" style={{ fontFamily: "var(--display)", color: "var(--text)" }}>
        {kit.title}
      </h1>
      <aside className="rounded-xl border p-5 mb-6" style={{ borderColor: "var(--accent)" }}>
        <strong>{paid ? "Ad · Affiliate links" : "Affiliate disclosure"}</strong>
        <div>
          {paid
            ? "If you buy through a link marked Ad, Frazzled Productions Ltd may earn a small commission at no extra cost to you."
            : "Frazzled Productions Ltd earns no commission from these recommendations."}
          {associate && " As an Amazon Associate, Frazzled Productions Ltd earns from qualifying purchases."}
        </div>
      </aside>
      <p className="text-lg">{kit.description}</p>
      {kit.items.map(({ title, advice, links }) => (
        <section key={title} aria-label={title}>
          <h2>{title}</h2>
          <p>{advice}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 font-bold">
            {links.map(({ shop, href, label, paid }) => (
              <a key={shop} href={href} rel={paid ? "noopener noreferrer nofollow sponsored" : "noopener noreferrer nofollow"}>
                {paid && "Ad · "}{label}<span className="sr-only"> for {title}</span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
