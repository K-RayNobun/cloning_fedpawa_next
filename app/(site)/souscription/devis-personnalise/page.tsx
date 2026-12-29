// ============================================================
// FEDPAWA — Page « Devis personnalisé » (FR)
// Route : /souscription/devis-personnalise
// Atteinte après la phase 1 du formulaire générique quand la
// configuration relève du SUR DEVIS PERSONNALISÉ de la grille
// tarifaire officielle (à la place de la phase 2 signature/paiement).
// ============================================================
import type { Metadata } from "next";
import DevisPersonnalise from "@/components/souscription-generique/DevisPersonnalise";
import { getDictionary } from "@/lib/i18n";
import { SITE_URL } from "@/lib/routes";

const { meta } = getDictionary("fr").shared;

export const metadata: Metadata = {
  title: { absolute: `Devis personnalisé — Souscription | ${meta.siteName}` },
  description:
    "Votre configuration appelle un tarif sur mesure : sollicitez un devis personnalisé FEDPAWA (honoraires et frais administratifs estimés) depuis votre Espace Client.",
  alternates: {
    canonical: SITE_URL + "/souscription/devis-personnalise",
    languages: {
      fr: SITE_URL + "/souscription/devis-personnalise",
      en: SITE_URL + "/en/souscription/devis-personnalise",
      "x-default": SITE_URL + "/souscription/devis-personnalise",
    },
  },
};

export default function Page() {
  return <DevisPersonnalise locale="fr" />;
}
