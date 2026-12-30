import type { Metadata } from "next";
import { ResourceKit } from "../../components/ResourceKit";
import { supplies as kit } from "../../lib/affiliate-resources";

export const metadata: Metadata = {
  title: kit.title,
  description: kit.description,
  alternates: { canonical: kit.path },
  openGraph: { title: kit.title, description: kit.description, url: kit.path },
};

export default function KitPage() {
  return <ResourceKit kit={kit} />;
}
