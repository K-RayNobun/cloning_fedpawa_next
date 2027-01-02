// ============================================================
// FEDPAWA — Page souscription creation-entreprise (miroir EN)
// Route : /en/souscription/creation-entreprise
// Miroir EN — source sans traduction EN (règle : JAMAIS INVENTER) →
// contenu FR conservé ; metadata EN, noindex (parcours utilisateur, pas SEO).
// Corrige les hreflang FR qui pointaient vers un 404.
// ============================================================
import type { Metadata } from "next";
import GeneriqueFormulaire from "@/components/souscription-generique/GeneriqueFormulaire";
import GeneriqueGuarded from "@/components/souscription-generique/GeneriqueGuarded";
import spec from "@/components/souscription-generique/specs/creation-entreprise.json";
import { appliquerTarifsSurSpec } from "@/lib/tarifs";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: `Company Formation — Online Subscription | FEDPAWA CORPORATE SOLUTIONS` },
  description: "Subscribe to FEDPAWA company formation: 6 steps with expert guidance. (Business labels remain in French pending spec translation — no invented translations.)",
  robots: { index: false, follow: true },
  alternates: {
    canonical: SITE_URL + "/en/souscription/creation-entreprise",
    languages: {
      fr: SITE_URL + "/souscription/creation-entreprise",
      en: SITE_URL + "/en/souscription/creation-entreprise",
      "x-default": SITE_URL + "/souscription/creation-entreprise",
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
