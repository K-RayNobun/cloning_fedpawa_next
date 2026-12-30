// ============================================================
// FEDPAWA — Hub des tutoriels (FR)
// Route : /tutoriels
// Documentation illustrée de la souscription aux 5 services +
// accès au tutoriel interactif « Essayer en mode guidé ».
// ============================================================

import type { Metadata } from "next";
import TutorielsHub from "@/components/tutoriels/TutorielsHub";
import { getDictionary } from "@/lib/i18n";
import { SITE_URL } from "@/lib/routes";

const { meta } = getDictionary("fr").shared;

export const metadata: Metadata = {
  title: {
    absolute: `Tutoriels de souscription — Guides pas à pas | ${meta.siteName}`,
  },
  description:
    "Comment souscrire à chacun des cinq services FEDPAWA : documentation illustrée pas à pas (accès, formulaire, paiement Mobile Money / virement, signature) et tutoriel interactif en mode guidé.",
  alternates: {
    canonical: SITE_URL + "/tutoriels",
    languages: {
      fr: SITE_URL + "/tutoriels",
      en: SITE_URL + "/en/tutoriels",
      "x-default": SITE_URL + "/tutoriels",
    },
  },
  openGraph: {
    type: "website",
    siteName: meta.siteName,
    title: "Tutoriels de souscription — Guides pas à pas",
    description:
      "Documentation illustrée de la souscription aux cinq services FEDPAWA + tutoriel interactif « Essayer en mode guidé ».",
    url: SITE_URL + "/tutoriels",
    locale: "fr_FR",
    images: [{ url: "/assets/images/og-cover.jpg", width: 1200, height: 630, alt: meta.siteName }],
  },
};

export default function TutorielsPage() {
  return <TutorielsHub locale="fr" />;
}
