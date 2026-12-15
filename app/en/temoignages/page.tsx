import TemoignagesView from "@/components/pages/TemoignagesView";
import { getTemoignages } from "@/content/testimonials";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/temoignages", "en", getTemoignages("en").seo);

export default function Page() {
  return (
    <div>
      <TemoignagesView locale="en" />    </div>
  );
}