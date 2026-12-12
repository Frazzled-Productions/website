import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideArticle } from "../../../components/GuideArticle";
import { publishedGuide, publishedGuides } from "../../../lib/guides";

// Roast Conductor guides, one page per published file in content/roast-conductor/guides/, prerendered at
// build. Any other slug, drafts included, is a 404 (dynamicParams = false).
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedGuides("roast-conductor").map((guide) => ({ slug: guide.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = publishedGuide("roast-conductor", (await params).slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: guide.route },
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.description,
      url: guide.route,
      siteName: "Frazzled Productions",
      locale: "en_GB",
      modifiedTime: guide.updated,
    },
  };
}

export default async function RoastConductorGuidePage({ params }: Props) {
  const guide = publishedGuide("roast-conductor", (await params).slug);
  if (!guide) notFound();
  return <GuideArticle guide={guide} />;
}
