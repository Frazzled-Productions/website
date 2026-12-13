import type { MetadataRoute } from "next";

// Every page route under app/ (not the /api endpoint). tests/sitemap.test.ts fails if a
// page.tsx is added or removed without updating this list. No lastModified: we do not
// track per-page edit dates, and a made-up date is worse than none.
// No app/robots.ts on purpose: the zone is reported to use Cloudflare's managed
// robots.txt, which a Worker-served one could fight. Not confirmed, so left alone.

const SITE = "https://frazzledproductions.com";

export const SITEMAP_PATHS = [
  "/",
  "/privacy",
  "/roast-conductor",
  "/roast-conductor/privacy",
  "/roast-conductor/sample-recipe",
  "/roast-conductor/support",
  "/loop-year",
  "/loop-year/privacy",
  "/loop-year/support",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map((path) => ({ url: path === "/" ? SITE : `${SITE}${path}` }));
}
