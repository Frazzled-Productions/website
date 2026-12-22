"use client";

// Shown when a page fails to render. Without it, React hands the error to Next's own fallback and Sentry
// never hears of it (website #144). It replaces the root layout, so it carries its own styles.
import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          display: "grid",
          placeContent: "center",
          gap: "1rem",
          padding: "1.5rem",
          textAlign: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#12001f",
          color: "#e8e0ff",
        }}
      >
        <title>Something went wrong | Frazzled Productions</title>
        <h1>Something went wrong</h1>
        <p>This page hit a fault. Please try again, or go back to the home page.</p>
        <p>
          <button type="button" onClick={() => retry()}>
            Try again
          </button>
        </p>
        <p>
          {/* A full page load, because the app itself has failed. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={{ color: "#ff2d78" }}>
            Frazzled Productions home page
          </a>
        </p>
      </body>
    </html>
  );
}
