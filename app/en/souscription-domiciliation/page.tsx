// Souscription domiciliation en — conversion de souscription_domiciliation.php (vague C).
// PAS de source EN pour ce flux (règle : JAMAIS INVENTER) :
// contenu + méta servis en FR (copie exacte de la page FR).

import type { Metadata } from "next";
import SouscriptionGuarded from "@/components/souscription-domiciliation/Guarded";
import { getDictionary } from "@/lib/i18n";
import { SITE_URL } from "@/lib/routes";

const { meta } = getDictionary("en").shared;

const title = "Domiciliation Subscription | FEDPAWA CORPORATE SOLUTIONS";
const description =
  "Subscribe to FEDPAWA company domiciliation: 6 steps (company, representative, contact, plan, KYC documents, billing), national and international packs, Mobile Money payment.";

export const metadata: Metadata = {
  // Title déjà complet (suffixe marque inclus) — absolute évite la
  // duplication du template « %s | FEDPAWA CORPORATE SOLUTIONS ».
  title: { absolute: title },
  description,
  robots: { index: false, follow: true },
  alternates: {
    canonical: SITE_URL + "/en/souscription-domiciliation",
    languages: {
      fr: SITE_URL + "/souscription-domiciliation",
      en: SITE_URL + "/en/souscription-domiciliation",
      "x-default": SITE_URL + "/souscription-domiciliation",
    },
  },
};

export default function EnSouscriptionPage() {
  // Audit #2 : garde data-auth="user" (client-side, parité source).
  return <SouscriptionGuarded locale="en" />;
}
