import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const serif = Fraunces({ variable: "--serif", subsets: ["latin"], axes: ["opsz"] });
const sans = Source_Sans_3({ variable: "--sans", subsets: ["latin"] });

const siteDescription =
  "Frazzled Productions is an independent software studio in London making Roast Conductor for iPhone and iPad, Loop Year for iPhone, and Koinori for learning Japanese.";

export const metadata: Metadata = {
  // Resolves relative metadata URLs (Open Graph, canonical) against the live site.
  metadataBase: new URL("https://frazzledproductions.com"),
  title: {
    default: "Frazzled Productions",
    template: "%s | Frazzled Productions",
  },
  description: siteDescription,
  openGraph: {
    siteName: "Frazzled Productions",
    title: "Frazzled Productions",
    description: siteDescription,
    url: "/",
    locale: "en_GB",
    type: "website",
    images: [
      {
        url: "/images/og-studio.png",
        width: 1200,
        height: 630,
        alt: "Frazzled Productions, an independent software studio in London making Roast Conductor, Loop Year and Koinori",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Frazzled Productions",
    description: siteDescription,
    images: ["/images/og-studio.png"],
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
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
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
