import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideArticle } from "../../../components/GuideArticle";
import { publishedGuide, publishedGuides } from "../../../lib/guides";

// Koinori guides, one page per published file in content/koinori/guides/, prerendered at
// build. Any other slug, drafts included, is a 404 (dynamicParams = false).
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedGuides("koinori").map((guide) => ({ slug: guide.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = publishedGuide("koinori", (await params).slug);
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

export default async function KoinoriGuidePage({ params }: Props) {
  const guide = publishedGuide("koinori", (await params).slug);
  if (!guide) notFound();
  return <GuideArticle guide={guide} />;
}
