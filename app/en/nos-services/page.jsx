import NosServicesView from "@/components/pages/NosServicesView";
import { getNosServices } from "@/content/services";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/nos-services", "en", getNosServices("en").seo);

export default function Page() {
  return <NosServicesView locale="en" />;
}
