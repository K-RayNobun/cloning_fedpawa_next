// ============================================================
// FEDPAWA — « Custom quote » page (EN)
// Route : /en/souscription/devis-personnalise
// ============================================================
import type { Metadata } from "next";
import DevisPersonnalise from "@/components/souscription-generique/DevisPersonnalise";
import { getDictionary } from "@/lib/i18n";
import { SITE_URL } from "@/lib/routes";

const { meta } = getDictionary("en").shared;

export const metadata: Metadata = {
  title: { absolute: `Custom quote — Subscription | ${meta.siteName}` },
  description:
    "Your configuration calls for a tailored quote: request your personalised FEDPAWA quote (fees and estimated administrative costs) from your Client Area.",
  alternates: {
    canonical: SITE_URL + "/en/souscription/devis-personnalise",
    languages: {
      fr: SITE_URL + "/souscription/devis-personnalise",
      en: SITE_URL + "/en/souscription/devis-personnalise",
      "x-default": SITE_URL + "/en/souscription/devis-personnalise",
    },
  },
};

export default function Page() {
  return <DevisPersonnalise locale="en" />;
}
