import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideIndex } from "../../components/GuideIndex";
import { publishedGuides } from "../../lib/guides";

// Index of the published Koinori guides, prerendered at build. With none published it is a
// 404, so nothing new appears on the site until a guide is published.
export const metadata: Metadata = {
  title: "Koinori guides",
  description: "Japanese pitch accent explained: the four patterns, minimal pairs, accent numbers, Tokyo and Kansai, and a daily practice routine, from the makers of Koinori.",
  alternates: { canonical: "/koinori/guides" },
};

export default function KoinoriGuidesPage() {
  const guides = publishedGuides("koinori");
  if (guides.length === 0) notFound();
  return <GuideIndex app="koinori" guides={guides} />;
}
