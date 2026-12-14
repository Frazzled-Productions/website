// Fails if a page the shipped apps link to from the App Store has gone (issue #30).
//
// required-routes.json lists the routes; each must have a page under app/ (app/<route>/page.tsx,
// .ts, .jsx or .js). A rename or deletion fails `npm run lint` instead of breaking a live app's
// privacy or support link. Run via `npm run check:routes`.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const list = JSON.parse(readFileSync('required-routes.json', 'utf8'));
const routes = Array.isArray(list.routes) ? list.routes : [];
if (routes.length === 0) {
  console.error('required-routes.json lists no routes.');
  process.exit(1);
}

const missing = [];
for (const route of routes) {
  if (typeof route !== 'string' || !/^\/[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(route)) {
    missing.push(`${JSON.stringify(route)} is not a route like "/loop-year/privacy".`);
    continue;
  }
  const dir = path.join('app', ...route.split('/').filter(Boolean));
  const found = ['page.tsx', 'page.ts', 'page.jsx', 'page.js'].some((f) => existsSync(path.join(dir, f)));
  if (!found) missing.push(`${route} has no page (expected ${dir}/page.tsx).`);
}

if (missing.length > 0) {
  console.error('Pages the App Store links to are missing:');
  for (const line of missing) console.error(`  - ${line}`);
  console.error('Restore them, or add a redirect and get Fraser\'s approval before renaming (issue #30).');
  process.exit(1);
}
console.log(`All ${routes.length} App Store pages exist.`);
