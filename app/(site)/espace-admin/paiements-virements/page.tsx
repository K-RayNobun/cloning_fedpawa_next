// ==========================================================
// FEDPAWA — Admin : liste des virements bancaires
// (routes /espace-admin/paiements-virements)
// ==========================================================

import type { Metadata } from "next";
import AdminDashboardGuarded from "@/components/admin-dashboard/Guarded";
import VirementsList from "@/components/espace-admin/virements/VirementsList";
import type { Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Virements bancaires | Admin FEDPAWA",
  description:
    "Tableau de bord admin : liste des virements bancaires déclarés par les clients, avec validation ou rejet des preuves.",
  robots: { index: false, follow: false },
};

export default function AdminPaiementsVirementsPage({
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
