import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { kitchen, supplies, searches } from "../app/lib/affiliate-resources.ts";
import { renderTsxModule } from "./render-tsx.ts";

for (const kit of [supplies, kitchen]) {
  test(kit.path + " discloses before retailer links", () => {
    const { html, exports } = renderTsxModule(path.resolve("app" + kit.path, "page.tsx"));
    assert.match(html, /Ad · Affiliate links/);
    assert.match(html, /may earn a small commission at no extra cost to you/);
    assert.match(html, /As an Amazon Associate, Frazzled Productions Ltd earns from qualifying purchases/);
    assert.ok(html.indexOf("Amazon Associate") < html.indexOf("<a "));
    assert.equal((exports.metadata as { alternates: { canonical: string } }).alternates.canonical, kit.path);
    for (const { links } of kit.items) {
      for (const { href, shop, label } of links) {
        const url = new URL(href);
        assert.equal(url.protocol, "https:");
        const amazon = shop === "UK" || shop === "US";
        if (amazon) {
          assert.equal(url.hostname, shop === "UK" ? "www.amazon.co.uk" : "www.amazon.com");
          assert.equal(url.searchParams.get("tag"), shop === "UK" ? "frazzledltd-21" : "frazzledltd-20");
        } else {
          assert.equal(url.searchParams.has("tag"), false);
        }
        const rel = amazon ? "noopener noreferrer nofollow sponsored" : "noopener noreferrer nofollow";
        const text = amazon ? "Ad · " + label : label;
        assert.ok(html.includes(`href="${href.replaceAll("&", "&amp;")}" rel="${rel}">${text}`));
      }
    }
  });
}

test("without tracking IDs both Amazon links are unpaid", () => {
  const links = searches("tin & rack", {});
  for (const link of links) assert.equal(new URL(link.href).searchParams.has("tag"), false);
  const kit = { ...kitchen, items: [{ ...kitchen.items[2], links }] };
  const { html } = renderTsxModule(path.resolve("app/components/ResourceKit.tsx"), "ResourceKit", { kit });
  assert.match(html, /earns no commission/);
  assert.doesNotMatch(html, /may earn|sponsored|Amazon Associate|Ad ·/);
  assert.equal(html.match(/rel="noopener noreferrer nofollow"/g)?.length, 2);
});

test("a UK tag activates disclosure without tagging US links", () => {
  const links = searches("tin & rack", { UK: "fixture" });
  assert.equal(new URL(links[0].href).searchParams.get("tag"), "fixture");
  assert.equal(new URL(links[1].href).searchParams.has("tag"), false);
  const kit = { ...kitchen, items: [{ ...kitchen.items[2], links }] };
  const { html } = renderTsxModule(path.resolve("app/components/ResourceKit.tsx"), "ResourceKit", { kit });
  assert.match(html, /As an Amazon Associate, Frazzled Productions Ltd earns from qualifying purchases/);
  assert.match(html, /rel="noopener noreferrer nofollow sponsored">Ad · Amazon UK/);
  assert.match(html, /rel="noopener noreferrer nofollow">Amazon US/);
  assert.doesNotMatch(html, /earns no commission/);
  assert.doesNotMatch(html, /Ad · Amazon US/);
});
