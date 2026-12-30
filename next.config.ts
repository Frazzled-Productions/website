import type { NextConfig } from "next";
import { withSentryConfig, type SentryBuildOptions } from "@sentry/nextjs/config";
import { sentryDsn } from "./app/lib/sentry-privacy.ts";

// Content Security Policy for static prerendered pages on Cloudflare Workers.
// Allows Cloudflare Web Analytics (production only), PostHog EU cookieless click capture,
// the optional Ko-fi embed modal, same-origin click counts (/api/event) and the same-origin
// Sentry tunnel (/monitoring).
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com https://eu.i.posthog.com",
  "frame-src https://ko-fi.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

export const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
] as const;

export const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Pre-optimized WebP/PNG assets served directly from Cloudflare Workers static assets.
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [...SECURITY_HEADERS],
      },
      {
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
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
