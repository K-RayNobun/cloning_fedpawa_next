// ============================================================
// FEDPAWA — Page signature → paiement (miroir EN)
// Route : /en/souscription/signature-paiement
// Miroir EN — source sans traduction EN (règle : JAMAIS INVENTER) →
// contenu FR conservé ; metadata EN, noindex (parcours utilisateur, pas SEO).
// Corrige les hreflang FR qui pointaient vers un 404.
// ============================================================
import type { Metadata } from "next";
import SouscriptionNouveauFlux from "@/components/souscription-domiciliation/SouscriptionNouveauFlux";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Signature & Payment — Domiciliation | FEDPAWA CORPORATE SOLUTIONS" },
  description: "Sign your domiciliation contract and proceed with Mobile Money payment. (Content served in French pending translation.)",
  robots: { index: false, follow: true },
  alternates: {
    canonical: SITE_URL + "/en/souscription/signature-paiement",
    languages: {
      fr: SITE_URL + "/souscription/signature-paiement",
      en: SITE_URL + "/en/souscription/signature-paiement",
      "x-default": SITE_URL + "/souscription/signature-paiement",
    },
  },
};

export default async function EnSignaturePaiementPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Tunnel selon le service : contrat (aperçu + signature) uniquement pour
  // la domiciliation — les autres services vont au paiement directement.
  const sp = await searchParams;
  const service = typeof sp.service === "string" && sp.service ? sp.service : "domiciliation";
  return // KEEN-0083 : chrome EN (dictionnaire souscription_domiciliation EN existe) ;
  // les libellés serveur restent FR tant que non traduits (JAMAIS INVENTER).
  <SouscriptionNouveauFlux locale="en" service={service} />;
}
