// Admin : liste des virements bancaires (miroir EN).
// Miroir EN — source sans traduction EN (règle : JAMAIS INVENTER) →
// contenu FR conservé ; metadata EN, noindex (parcours utilisateur, pas SEO).
// Corrige les hreflang FR qui pointaient vers un 404.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";
import AdminDashboardGuarded from "@/components/admin-dashboard/Guarded";
import VirementsList from "@/components/espace-admin/virements/VirementsList";
import type { Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Bank Transfers | Admin FEDPAWA",
  description: "Admin dashboard: list of bank transfers declared by clients, with validation or rejection of proofs.",
  robots: { index: false, follow: false },
  alternates: {
    canonical: SITE_URL + "/en/espace-admin/paiements-virements",
  },
};

export default function EnAdminPaiementsVirementsPage({
  locale,
}: {
  locale: Locale;
}) {
  return (
    <main className="db-main virements-main">
      <div className="db-welcome">
        <div>
          <h1>Virements bancaires</h1>
          <p>
            Consultez, validez ou rejetez les preuves de virement bancaire
            soumises par les clients.
          </p>
        </div>
      </div>

      <VirementsList locale={locale} />
    </main>
  );
}
