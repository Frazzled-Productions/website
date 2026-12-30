import type { MetadataRoute } from "next";
import { GUIDE_APPS, publishedGuides } from "./lib/guides.ts";

// Every page route under app/ (not the /api endpoint). tests/sitemap.test.ts fails if a
// page.tsx is added or removed without updating this list. No lastModified: we do not
// track per-page edit dates, and a made-up date is worse than none.
// Guides are added from content/ at build (app/lib/guides.ts): each published guide, and
// its app's guide index once it has one, with lastModified from the guide's `updated`.
// No app/robots.ts on purpose: the zone is reported to use Cloudflare's managed
// robots.txt, which a Worker-served one could fight. Not confirmed, so left alone.

const SITE = "https://frazzledproductions.com";

export const SITEMAP_PATHS = [
  "/",
  "/fan-projects",
  "/privacy",
  "/roast-conductor",
  "/roast-conductor/calculator",
  "/roast-conductor/kit",
  "/roast-conductor/privacy",
  "/roast-conductor/sample-recipe",
  "/roast-conductor/support",
  "/roast-conductor/terms",
  "/loop-year",
  "/loop-year/planner",
  "/loop-year/supplies",
  "/loop-year/privacy",
  "/loop-year/terms",
  "/loop-year/support",
  "/koinori",
  "/koinori/privacy",
  "/koinori/support",
  "/koinori/terms",
] as const;

/** Sitemap entries for the published guides and their indexes; drafts are never listed. */
export function guideEntries(root: string = process.cwd()): MetadataRoute.Sitemap {
  return GUIDE_APPS.flatMap((app) => {
    const guides = publishedGuides(app, root);
    if (guides.length === 0) return [];
    // publishedGuides is newest first, so the index changed when its newest guide did.
    return [
      { url: `${SITE}/${app}/guides`, lastModified: guides[0].updated },
      ...guides.map((guide) => ({ url: `${SITE}${guide.route}`, lastModified: guide.updated })),
    ];
  });
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...SITEMAP_PATHS.map((path) => ({ url: path === "/" ? SITE : `${SITE}${path}` })),
    ...guideEntries(),
  ];
}
