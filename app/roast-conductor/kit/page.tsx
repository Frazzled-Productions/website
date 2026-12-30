import { kitMetadata, ResourceKit } from "../../components/ResourceKit";
import { kitchen } from "../../lib/affiliate-resources";

export const metadata = kitMetadata(kitchen);

export default function KitPage() {
  return <ResourceKit kit={kitchen} />;
}
