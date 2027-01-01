# AGENTS.md - website (frazzledproductions.com)

Layer 2 product repo: the public company website, a Next.js app deployed to a Cloudflare Worker
with OpenNext (`.github/workflows/deploy.yml`). Public-facing
copy: everything shipped here is read by outsiders (and by Apple/vendors verifying the company),
so check copy reads correctly to someone who has never heard of us.

## Where to store information
Defaults per `ops/standards/where-things-live.md` and `ops/KNOWLEDGE.md`. Site copy and assets live
here; company facts it displays (addresses, product descriptions) have their home of record in
`ops` or Drive - reference, never fork.

## Conventions
Company standards: `ops/standards/`. Repo-local: `npm run dev` to run, `npm run lint` before committing.

Node major: `.nvmrc` is the home of record, chosen to match `poke-memory` and the shared CI
workflow's own documented example. `package.json` `engines` restates it only because npm (and Vercel, until the
cutover) cannot read `.nvmrc`; nothing else should. Workflows take it via
`node-version-file: .nvmrc`, never a `node-version:` literal, and `npm run check:node-version` fails
if any of those drift apart (issue #14). CI runs that check right after `npm ci` (issues #12, #78, #79).

App Store pages: the routes in `required-routes.json` are linked from the shipped apps (privacy, support,
terms). `npm run lint` fails if one has no page. Renaming one needs a redirect and Fraser's approval (#30).

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
