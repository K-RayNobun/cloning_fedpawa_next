// ============================================================
// FEDPAWA — Page souscription oapi (miroir EN)
// Route : /en/souscription/oapi
// Miroir EN — source sans traduction EN (règle : JAMAIS INVENTER) →
// contenu FR conservé ; metadata EN, noindex (parcours utilisateur, pas SEO).
// Corrige les hreflang FR qui pointaient vers un 404.
// ============================================================
import type { Metadata } from "next";
import GeneriqueFormulaire from "@/components/souscription-generique/GeneriqueFormulaire";
import GeneriqueGuarded from "@/components/souscription-generique/GeneriqueGuarded";
import spec from "@/components/souscription-generique/specs/oapi.json";
import { appliquerTarifsSurSpec } from "@/lib/tarifs";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: `OAPI Protection — Online Subscription | FEDPAWA CORPORATE SOLUTIONS` },
  description: "Subscribe to FEDPAWA OAPI protection: trademark, logo, software, design, patent. (Business labels remain in French pending spec translation — no invented translations.)",
  robots: { index: false, follow: true },
  alternates: {
    canonical: SITE_URL + "/en/souscription/oapi",
    languages: {
      fr: SITE_URL + "/souscription/oapi",
      en: SITE_URL + "/en/souscription/oapi",
      "x-default": SITE_URL + "/souscription/oapi",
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
