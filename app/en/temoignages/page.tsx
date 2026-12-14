import TemoignagesView from "@/components/pages/TemoignagesView";
import Newsletter from "@/components/Newsletter";
import { getTemoignages } from "@/content/testimonials";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/temoignages", "en", getTemoignages("en").seo);

export default function Page() {
  return (
    <div>
      <TemoignagesView locale="en" />
      <Newsletter
        title="Receive our case studies"
        text="One email per month maximum: a real case, a key figure, a practical advice. No spam, instant unsubscribe."
        buttonText="Subscribe"
        placeholder="Professional email"
        successText="Thanks! You will receive our case studies."
        errorText="Error, please try again."
      />
    </div>
  );
}