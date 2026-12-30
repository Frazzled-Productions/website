import type { Kit } from "../lib/affiliate-resources";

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
          Some links on this page may earn Frazzled Productions Ltd a small commission at no extra cost to you if you buy through them.{" "}
          {paid ? "We mark these links as ads." : "Currently none of these links earn commission."}
          {associate && " As an Amazon Associate I earn from qualifying purchases."}
        </div>
      </aside>
      <p className="text-lg">{kit.description}</p>
      {kit.items.map(({ title, advice, links }) => (
        <section key={title} aria-label={title}>
          <h2>{title}</h2>
          <p>{advice}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 font-bold">
            {links.map(({ shop, href, label, paid }) => (
              <a key={shop} href={href} rel="sponsored nofollow">
                {paid && "Ad · "}{label}<span className="sr-only"> for {title}</span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
