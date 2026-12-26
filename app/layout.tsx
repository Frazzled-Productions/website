import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const serif = Fraunces({ variable: "--serif", subsets: ["latin"], axes: ["opsz"] });
const sans = Source_Sans_3({ variable: "--sans", subsets: ["latin"] });

export const metadata: Metadata = {
  // Resolves relative metadata URLs (Open Graph, canonical) against the live site.
  metadataBase: new URL("https://frazzledproductions.com"),
  title: {
    default: "Frazzled Productions",
    template: "%s | Frazzled Productions",
  },
  description:
    "Software for the fun of it. Frazzled Productions is an independent software studio in London that makes apps, including Roast Conductor for iPhone and iPad and Loop Year for iPhone.",
  openGraph: {
    siteName: "Frazzled Productions",
    locale: "en_GB",
    type: "website",
  },
};

// Cloudflare Web Analytics site token: a public site tag, not a secret, set as a repository
// variable for production builds only, so local and preview builds send no page views.
const cfBeaconToken = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable}`}
    >
      <body>
        {children}
        {cfBeaconToken && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cfBeaconToken })}
          />
        )}
      </body>
    </html>
  );
}
