import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideIndex } from "../../components/GuideIndex";
import { publishedGuides } from "../../lib/guides";

// Index of the published Loop Year guides, prerendered at build. With none published it is a
// 404, so nothing new appears on the site until a guide is published.
export const metadata: Metadata = {
  title: "Loop Year guides",
  description: "Temperature blanket colour charts, yarn amounts, sizes, layouts and catching up on missed days, from the makers of Loop Year.",
  alternates: { canonical: "/loop-year/guides" },
};

export default function LoopYearGuidesPage() {
  const guides = publishedGuides("loop-year");
  if (guides.length === 0) notFound();
  return <GuideIndex app="loop-year" guides={guides} />;
}
