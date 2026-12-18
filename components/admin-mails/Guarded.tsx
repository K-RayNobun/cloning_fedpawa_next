// ==========================================================
// FEDPAWA — Admin Mails gardé (CONTRAT-MAIL.md §3) : même
// garde admin que /admin/publications (useAuthGuard "admin") :
// client → espace client, anonyme → auth.
// DURCI (mandat 2026-12) : le contenu protégé n'est rendu QUE sur
// « allowed ». Pendant « checking » : écran de vérification ; sur
// « error » (API injoignable) : carte d'erreur réessayable — jamais
// la boîte mail (l'UI complète restait visible en tapant l'URL).
// ==========================================================

"use client";

import AdminMails from "@/components/admin-mails/Component";
import { useAuthGuard } from "@/components/dashboard/useAuthGuard";
import { GuardChecking, GuardError } from "@/components/dashboard/GuardScreens";
import type { Locale } from "@/lib/i18n";

export default function AdminMailsGuarded({
  locale,
}: {
  locale: Locale;
}) {
  const guard = useAuthGuard("admin", locale);

  if (guard.status === "checking") return <GuardChecking locale={locale} />;
  if (guard.status === "error") return <GuardError locale={locale} />;
  if (guard.status === "denied") return null;

  return <AdminMails locale={locale} />;
}
