// ==========================================================
// FEDPAWA — Admin Publications gardé (Phase 1) : garde admin
// (parité auth-guard.js data-auth="admin") dans un client
// component : client → espace client, anonyme → auth.
// DURCI : rendu uniquement sur « allowed » (écran de vérification
// pendant « checking », carte d'erreur réessayable sur « error »).
// ==========================================================

"use client";

import AdminPublications from "@/components/admin-publications/Component";
import { useAuthGuard } from "@/components/dashboard/useAuthGuard";
import { GuardChecking, GuardError } from "@/components/dashboard/GuardScreens";
import type { Locale } from "@/lib/i18n";

export default function AdminPublicationsGuarded({
  locale,
}: {
  locale: Locale;
}) {
  const guard = useAuthGuard("admin", locale);

  if (guard.status === "checking") return <GuardChecking locale={locale} />;
  if (guard.status === "error") return <GuardError locale={locale} />;
  if (guard.status === "denied") return null;

  return <AdminPublications locale={locale} />;
}
