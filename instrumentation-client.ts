// Browser error reports to Sentry EU, sent through /monitoring (website #144). Off unless
// NEXT_PUBLIC_SENTRY_DSN is a Sentry EU address at build; app/lib/sentry-privacy.ts has the privacy rules.
import * as Sentry from '@sentry/nextjs';
import { errorOnly, sentryOptions } from './app/lib/sentry-privacy.ts';

Sentry.init({
  ...sentryOptions(process.env.NEXT_PUBLIC_SENTRY_DSN),
  integrations: errorOnly,
});
