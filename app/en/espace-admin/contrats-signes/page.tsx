// Admin : liste des contrats de signature (miroir EN).
// Miroir EN — source sans traduction EN (règle : JAMAIS INVENTER) →
// contenu FR conservé ; metadata EN, noindex (parcours utilisateur, pas SEO).
// Corrige les hreflang FR qui pointaient vers un 404.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";
import AdminDashboardGuarded from "@/components/admin-dashboard/Guarded";
import ContractSigningList from "@/components/espace-client/signature/ContractSigningList";
import type { Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Electronic Contracts | Admin FEDPAWA",
  description: "Admin dashboard: list of all electronic signature contracts, with status, date and signed PDF download.",
  robots: { index: false, follow: false },
  alternates: {
    canonical: SITE_URL + "/en/espace-admin/contrats-signes",
  },
};

export default function EnAdminContratsSignesPage({ locale }: { locale: Locale }) {
  return (
    <main className="db-main sig-main">
      <div className="db-welcome">
        <div>
          <h1>Contrats électroniques</h1>
          <p>
            Consultez tous les contrats de signature électronique de la plateforme.
          </p>
        </div>
      </div>

      <ContractSigningList adminView={true} />
    </main>
  );
}
