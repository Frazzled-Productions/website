import type { NextConfig } from "next";
import { withSentryConfig, type SentryBuildOptions } from "@sentry/nextjs/config";
import { sentryDsn } from "./app/lib/sentry-privacy.ts";

const nextConfig: NextConfig = {
  /* config options here */
};

// Source maps are made and uploaded only when SENTRY_AUTH_TOKEN is set too, then deleted, so they are
// never served. The build uses Turbopack, which ignores anything under a `webpack` key here.
export const sentryBuildOptions: SentryBuildOptions = {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  sourcemaps: { deleteSourcemapsAfterUpload: true },
  tunnelRoute: "/monitoring",
  silent: !process.env.CI,
  telemetry: false,
  suppressOnRouterTransitionStartWarning: true,
  bundleSizeOptimizations: { excludeTracing: true, excludeDebugStatements: true },
};

const rawDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (rawDsn && !sentryDsn(rawDsn)) {
  console.warn("NEXT_PUBLIC_SENTRY_DSN is not a Sentry EU address, so error reports are off.");
}

export default sentryDsn(rawDsn) ? withSentryConfig(nextConfig, sentryBuildOptions) : nextConfig;
