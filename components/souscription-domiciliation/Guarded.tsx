// ==========================================================
// FEDPAWA — Souscription gardée (audit #2 : data-auth="user"
// source souscription_domiciliation.php). Garde client-side :
// anonyme → /authentification?next=…, connecté → souscription.
// Prérendu statique intact (JS redirect, parité auth-guard.js).
// ==========================================================

"use client";

import Souscription from "@/components/souscription-domiciliation/Souscription";
import PageLoader from "@/components/ui/PageLoader";
import VerificationGateModal from "@/components/verification/VerificationGateModal";
import { useUserPageGuard, SouscriptionInterditeEcran } from "@/components/dashboard/useUserPageGuard";
import type { Locale } from "@/lib/i18n";

export default function SouscriptionGuarded({ locale }: { locale: Locale }) {
  const { status } = useUserPageGuard(locale);

  // F21 (audit défaillance 21) : plus d'écran blanc — état d'attente
  // pendant checking, message « indisponible » si l'API est injoignable,
  // null sur denied (redirection vers /authentification?next= en cours).
  if (status === "checking") return <PageLoader />;
  // Mandat 2027-01-01 : admin et partenaire ne peuvent PAS souscrire —
  // message d'erreur explicite (l'API refuse aussi en 403).
  if (status === "blocked_staff") return <SouscriptionInterditeEcran />;
  if (status === "error") {
    return (
      <div className="container px-4 py-20 text-center">
        <div className="alert alert-warning" role="alert">
          <h3>Service momentanément indisponible</h3>
          <p>Nous ne pouvons pas vérifier votre session pour le moment. Réessayez dans un instant.</p>
          <p>
            <a href="/">Retour à l'accueil</a> ou <a href="/contact">contactez-nous</a>.
          </p>
        </div>
      </div>
    );
  }
  if (status !== "allowed") return null;

  // Modal bloquante non fermable si e-mail non vérifié (CONTRAT-VERIF) :
  // le contenu reste rendu derrière (reprise fluide après vérification).
  return (
    <>
      <Souscription locale={locale} />
      <VerificationGateModal locale={locale} />
    </>
  );
}
