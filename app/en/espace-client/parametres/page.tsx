// Espace Client > Paramètres (miroir EN).
// Miroir EN — source sans traduction EN (règle : JAMAIS INVENTER) →
// contenu FR conservé ; metadata EN, noindex (parcours utilisateur, pas SEO).
// Corrige les hreflang FR qui pointaient vers un 404.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";
import ParametresClient from "@/components/espace-client/parametres/ParametresClient";

export const metadata: Metadata = {
  title: { absolute: "Settings | FEDPAWA CORPORATE SOLUTIONS" },
  description: "Manage your FEDPAWA client area settings: push notifications and per-event preferences.",
  robots: { index: false, follow: false },
  alternates: {
    canonical: SITE_URL + "/en/espace-client/parametres",
  },
};

export default function EnParametresPage() {
  return <ParametresClient />;
}
