import TemoignagesView from "@/components/pages/TemoignagesView";
import { getTemoignages } from "@/content/testimonials";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/temoignages", "fr", getTemoignages("fr").seo);

export default function Page() {
  return (
    <div>
      <TemoignagesView locale="fr" />    </div>
  );
}