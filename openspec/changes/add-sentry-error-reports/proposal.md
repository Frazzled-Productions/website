## Why

Nobody hears about it when a page on the website breaks. Roast Conductor (roast-conductor #416) and Loop Year (loop-year #294) are about to send crash reports to Sentry, and their public privacy policies must say so before those builds ship (website #144).

## What Changes

- Add `@sentry/nextjs`, reporting errors only to Sentry's EU region. It is off unless `NEXT_PUBLIC_SENTRY_DSN` is a Sentry EU address when the site is built, so merging this sends nothing.
- Build each report from an allow-list, with emails, IP addresses and query strings removed from the text that is kept.
- Send browser reports through `/monitoring`, which passes on the report but no visitor header or IP address.
- Add an error page for a page that fails to render, so those faults are reported too.
- Add a "Crash reports (Sentry EU)" section to both app policies and an "Error reports" section to the website notice.

## Clarifications

- **`sendDefaultPii: false`:** SDK version 11, which Poke Memory uses, removed this option. Its replacement, `dataCollection`, is set with every category off.
- **Our own tunnel route:** the SDK's `tunnelRoute` handler passes the visitor's IP address to Sentry and needs a Node server, which a Cloudflare Worker is not. `tunnelRoute` still tells the browser where to post; `app/monitoring/route.ts` answers.
- **Koinori:** its privacy policy is on koinori.com, not in this repo, so it is not changed here.

## Impact

- Also touches: `next.config.ts`, `instrumentation.ts`, `instrumentation-client.ts`, the production build step in `deploy.yml`, the Worker and browser bundle sizes.
- Pull request previews get no address, so they send nothing.
- To turn it on, Fraser sets the variables `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORG` and `SENTRY_PROJECT`, and the `production` environment secret `SENTRY_AUTH_TOKEN` for readable stack traces.
