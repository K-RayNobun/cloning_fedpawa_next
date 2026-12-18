// ==========================================================
// FEDPAWA — lecteur URL pour la visionneuse document admin (vague D)
// Lit ?type=&id=&file= (client component — useSearchParams), applique
// la garde admin puis rend la fiche. <Suspense> requis par
// cacheComponents (useSearchParams suspend au prerender).
// ==========================================================

"use client";

import { useSearchParams } from "next/navigation";
import AdminDocument from "@/components/admin-document/Component";
import { useAuthGuard } from "@/components/dashboard/useAuthGuard";
import { GuardChecking, GuardError } from "@/components/dashboard/GuardScreens";
import type { Locale } from "@/lib/i18n";

export default function AdminDocumentReader({ locale }: { locale: Locale }) {
  const guard = useAuthGuard("admin", locale);
  const searchParams = useSearchParams();

  // DURCI : rendu uniquement sur « allowed » — pendant la vérification
  // on affiche l'écran de contrôle, sur « error » la carte réessayable.
  // Le document (données, lien) n'est jamais rendu sans rôle confirmé.
  if (guard.status === "checking") return <GuardChecking locale={locale} />;
  if (guard.status === "error") return <GuardError locale={locale} />;
  if (guard.status === "denied") {
    // Garde en cours / redirection : rendu vide (parité auth-guard.js).
    return null;
  }

  return (
    <AdminDocument
      locale={locale}
      docType={searchParams.get("type") ?? ""}
      docId={searchParams.get("id") ?? ""}
      docFile={searchParams.get("file") ?? ""}
    />
  );
}
