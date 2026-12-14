import ProfilsHubView from "@/components/pages/ProfilsHubView";
import { getProfilsHub } from "@/content/profiles";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/profils", "en", getProfilsHub("en").seo);

export default function Page() {
  return <ProfilsHubView locale="en" />;
}
