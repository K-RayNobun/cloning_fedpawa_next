// ============================================================
// FEDPAWA — Page souscription domiciliation (miroir EN)
// Route : /en/souscription/domiciliation
// Source sans traduction EN des specs JSON (règle : JAMAIS
// INVENTER) → formulaire servi en FR ; metadata EN, noindex
// (contenu dupliqué du miroir FR, destiné au parcours utilisateur).
// Corrige les hreflang des pages FR qui pointaient vers un 404.
// ============================================================
import type { Metadata } from "next";
import GeneriqueFormulaire from "@/components/souscription-generique/GeneriqueFormulaire";
import GeneriqueGuarded from "@/components/souscription-generique/GeneriqueGuarded";
import spec from "@/components/souscription-generique/specs/domiciliation.json";
import { appliquerTarifsSurSpec } from "@/lib/tarifs";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Company Domiciliation — Online Subscription | FEDPAWA CORPORATE SOLUTIONS" },
  description: "Subscribe to FEDPAWA company domiciliation: 6 steps, national and international packs, Mobile Money payment. (Form served in French pending translation.)",
  robots: { index: false, follow: true },
  alternates: {
    canonical: SITE_URL + "/en/souscription/domiciliation",
    languages: {
      fr: SITE_URL + "/souscription/domiciliation",
      en: SITE_URL + "/en/souscription/domiciliation",
      "x-default": SITE_URL + "/souscription/domiciliation",
    },
  },
};

export default function EnSouscriptionDomiciliationPage() {
  return (
    <GeneriqueGuarded locale="fr">
      <GeneriqueFormulaire locale="fr" spec={appliquerTarifsSurSpec(spec as any)} />
    </GeneriqueGuarded>
  );
}
