// ==========================================================
// FEDPAWA — Garde d'authentification pour les formulaires
// génériques de souscription (phase 1).
//
// Règle produit obligatoire : dès qu'un visiteur tente de
// souscrire à un service (page /souscription/<service>), il
// doit être renvoyé vers la page d'authentification s'il
// n'est pas connecté, puis ramené sur la souscription après
// connexion (préservation du momentum, ?next=).
//
// Mandat partenaire 2027-01-01 : SEUL LE CLIENT peut souscrire —
// un compte admin ou partenaire reçoit un message d'erreur
// explicite (statut « blocked_staff ») au lieu du formulaire.
//
// Client-side uniquement (JS redirect), parité avec
// TunnelGuarded : le prérendu statique reste intact.
// ==========================================================

"use client";

import { Suspense } from "react";
import type { ReactNode } from "react";
import { useUserPageGuard, SouscriptionInterditeEcran } from "@/components/dashboard/useUserPageGuard";
import VerificationGateModal from "@/components/verification/VerificationGateModal";
import type { Locale } from "@/lib/i18n";

export default function GeneriqueGuarded({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const { status } = useUserPageGuard(locale);

  if (status === "checking") {
    return (
      <div className="container px-4 py-20 text-center" aria-busy="true">
        <div className="alert alert-info" role="status">
          Vérification de votre session…
        </div>
      </div>
    );
  }

  if (status === "error") {
    // Fusion alt-prod F21 : API injoignable ≠ absence de session.
    // On affiche « indisponible » au lieu de réclamer une connexion.
    return (
      <div className="container px-4 py-20 text-center" role="alert">
        <div className="alert alert-warning">
          Service momentanément indisponible. Veuillez réessayer dans quelques instants.
        </div>
      </div>
    );
  }

  // Mandat 2027-01-01 : admin et partenaire ne peuvent PAS souscrire —
  // message d'erreur explicite (l'API refuse aussi en 403).
  if (status === "blocked_staff") {
    return <SouscriptionInterditeEcran />;
  }

  if (status !== "allowed") {
    return (
      <div className="container px-4 py-20 text-center">
        <div className="alert alert-warning" role="alert">
          <h3>Accès requis</h3>
          <p>Vous devez être connecté pour accéder au formulaire de souscription.</p>
          <p>
            Veuillez vous <a href="/authentification">connecter</a> ou{" "}
            <a href="/authentification?action=register">créer un compte</a> pour continuer.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={<div>Loading…</div>}>
      <>
        {children}
        <VerificationGateModal locale={locale} />
      </>
    </Suspense>
  );
}
