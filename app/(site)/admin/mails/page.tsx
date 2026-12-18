// Admin Mails FR — boîte de réception admin (CONTRAT-MAIL.md §3) :
// liste paginée antichronologique, filtre non-lus, recherche, badge
// de non-lus, détail (corps HTML assaini + pièces jointes), marquer
// comme lu.
// BUG-002 (recette vague 2, 2026-12) : cette page rendait <AdminMails>
// DIRECTEMENT, sans le garde admin — un client ou un anonyme tapant
// l'URL voyait la boîte mail. L'EN mirror utilisait déjà AdminMailsGuarded.
// Corrigé : même garde que publications/dashboard (rôle confirmé par
// GET /api/v1/auth/me, écran de vérification pendant le contrôle).

import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";
import AdminMailsGuarded from "@/components/admin-mails/Guarded";

const title = "Boîte de réception Admin | FEDPAWA CORPORATE SOLUTIONS";
const description =
  "Administration de la boîte de réception FEDPAWA (courrier reçu @fedpawa.com) : liste, filtre non lus, recherche, détail assaini et pièces jointes (réservé au rôle admin).";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: false, follow: false },
  alternates: {
    canonical: SITE_URL + "/admin/mails",
    languages: {
      fr: "/admin/mails",
      en: "/en/admin/mails",
    },
  },
};

export default function AdminMailsPage() {
  return <AdminMailsGuarded locale="fr" />;
}
