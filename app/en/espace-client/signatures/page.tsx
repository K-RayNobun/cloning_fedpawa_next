// Espace client : liste des contrats de signature (miroir EN).
// Miroir EN — source sans traduction EN (règle : JAMAIS INVENTER) →
// contenu FR conservé ; metadata EN, noindex (parcours utilisateur, pas SEO).
// Corrige les hreflang FR qui pointaient vers un 404.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";
import SignaturesGuarded from "@/components/espace-client/signature/SignaturesGuarded";

export const metadata: Metadata = {
  title: { absolute: "Electronic Contracts | FEDPAWA CORPORATE SOLUTIONS" },
  description: "View and download your electronically signed contracts from your FEDPAWA client area.",
  robots: { index: false, follow: false },
  alternates: {
    canonical: SITE_URL + "/en/espace-client/signatures",
  },
};

export default function EnSignaturesPage() {
  return <SignaturesGuarded locale="en" />;
}
