import { kitMetadata, ResourceKit } from "../../components/ResourceKit";
import { supplies } from "../../lib/affiliate-resources";

export const metadata = kitMetadata(supplies);

export default function KitPage() {
  return <ResourceKit kit={supplies} />;
}
