// ============================================================
// FEDPAWA — Page souscription contrats (miroir EN)
// Route : /en/souscription/contrats
// Miroir EN — source sans traduction EN (règle : JAMAIS INVENTER) →
// contenu FR conservé ; metadata EN, noindex (parcours utilisateur, pas SEO).
// Corrige les hreflang FR qui pointaient vers un 404.
// ============================================================
import type { Metadata } from "next";
import GeneriqueFormulaire from "@/components/souscription-generique/GeneriqueFormulaire";
import GeneriqueGuarded from "@/components/souscription-generique/GeneriqueGuarded";
import spec from "@/components/souscription-generique/specs/contrats.json";
import { appliquerTarifsSurSpec } from "@/lib/tarifs";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: `Contract Drafting — Online Subscription | FEDPAWA CORPORATE SOLUTIONS` },
  description: "Subscribe to FEDPAWA contract drafting: commercial, employment, service, confidentiality, lease, distribution, franchise, subcontracting. (Business labels remain in French pending spec translation — no invented translations.)",
  robots: { index: false, follow: true },
  alternates: {
    canonical: SITE_URL + "/en/souscription/contrats",
    languages: {
      fr: SITE_URL + "/souscription/contrats",
      en: SITE_URL + "/en/souscription/contrats",
      "x-default": SITE_URL + "/souscription/contrats",
    },
  },
};

export default function EnSouscriptionPage() {
  return (
    <GeneriqueGuarded locale="en">
      <GeneriqueFormulaire locale="fr" spec={appliquerTarifsSurSpec(spec as any)} />
    </GeneriqueGuarded>
  );
}
