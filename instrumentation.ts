// Server-side error reports to Sentry EU (website #144). Off unless NEXT_PUBLIC_SENTRY_DSN is a Sentry
// EU address at build; app/lib/sentry-privacy.ts has the privacy rules.
import * as Sentry from '@sentry/nextjs';
import { errorOnly, sentryOptions } from './app/lib/sentry-privacy.ts';

export function register(): void {
  Sentry.init({
    ...sentryOptions(process.env.NEXT_PUBLIC_SENTRY_DSN),
    integrations: (defaults) => [
      ...errorOnly(defaults),
      // `tunnelRoute` in next.config.ts makes the SDK answer /monitoring itself on a Node server,
      // passing on IP addresses. This leaves it to app/monitoring/route.ts everywhere.
      Sentry.serveTunnelIntegration({ path: '/monitoring', intercept: false }),
    ],
  });
}

export const onRequestError = Sentry.captureRequestError;
