import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { kitchen, supplies, searches } from "../app/lib/affiliate-resources.ts";
import { renderTsxModule } from "./render-tsx.ts";

for (const kit of [supplies, kitchen]) {
  test(kit.path + " discloses before retailer links", () => {
    const { html, exports } = renderTsxModule(path.resolve("app" + kit.path, "page.tsx"));
    assert.match(html, /Currently none/);
    assert.ok(html.indexOf("small commission") < html.indexOf("<a "));
    assert.equal((exports.metadata as { alternates: { canonical: string } }).alternates.canonical, kit.path);
    assert.equal(html.match(/rel="sponsored nofollow"/g)?.length, kit.items.length * 2);
    for (const { links } of kit.items) {
      for (const { href } of links) {
        const url = new URL(href);
        assert.equal(url.protocol, "https:");
        assert.equal(url.searchParams.has("tag"), false);
        assert.ok(html.includes(href));
      }
    }
  });
}

test("a UK tag activates disclosure without tagging US links", () => {
  const links = searches("tin & rack", { UK: "fixture" });
  assert.equal(new URL(links[0].href).searchParams.get("tag"), "fixture");
  assert.equal(new URL(links[1].href).searchParams.has("tag"), false);
  const kit = { ...kitchen, items: [{ ...kitchen.items[2], links }] };
  const { html } = renderTsxModule(path.resolve("app/components/ResourceKit.tsx"), "ResourceKit", { kit });
  assert.match(html, /As an Amazon Associate I earn from qualifying purchases/);
  assert.match(html, /Ad · Amazon UK/);
  assert.doesNotMatch(html, /Ad · Amazon US/);
});
