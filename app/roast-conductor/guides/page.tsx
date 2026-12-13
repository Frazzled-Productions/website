import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideIndex } from "../../components/GuideIndex";
import { publishedGuides } from "../../lib/guides";

// Index of the published Roast Conductor guides, prerendered at build. With none published it is a
// 404, so nothing new appears on the site until a guide is published.
export const metadata: Metadata = {
  title: "Roast Conductor guides",
  description: "Roast timings, thermometer temperatures and one-oven plans for Sunday roasts, Christmas and Thanksgiving, from the makers of Roast Conductor.",
  alternates: { canonical: "/roast-conductor/guides" },
};

export default function RoastConductorGuidesPage() {
  const guides = publishedGuides("roast-conductor");
  if (guides.length === 0) notFound();
  return <GuideIndex app="roast-conductor" guides={guides} />;
}
