import FaqView from "@/components/pages/FaqView";
import { getFaqPage } from "@/content/faq";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/faq", "fr", getFaqPage("fr").seo);

export default function Page() {
  return <FaqView locale="fr" />;
}
