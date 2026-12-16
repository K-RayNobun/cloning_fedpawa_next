// ==========================================================
// FEDPAWA — Espace Client gardé (vague D + recette 2026-12)
// Garde client (parité auth-guard.js data-auth="client") dans un
// client component : admin → dashboard admin, anonyme → auth.
// BUG constaté en recette : API injoignable → statut "denied"
// rendait `null` → page vide (header/footer seuls visibles).
// Correction : erreur réseau (status 0) → carte d'erreur visible
// au lieu d'une page blanche.
// ==========================================================

"use client";

import EspaceClient from "@/components/espace-client/Component";
import VerificationBanner from "@/components/verification/VerificationBanner";
import { useAuthGuard } from "@/components/dashboard/useAuthGuard";
import Link from "next/link";
import { routesFor } from "@/lib/routes";
import type { Locale } from "@/lib/i18n";

export default function EspaceClientGuarded({ locale }: { locale: Locale }) {
  const guard = useAuthGuard("client", locale);
  const routes = routesFor(locale);

  // Vérification en cours : rendu vide (parité auth-guard.js source).
  if (guard.status === "checking") {
    return null;
  }

  // Accès refusé avec redirection (anonyme → auth, admin → dashboard) :
  // rendu vide le temps de la redirection, comme avant.
  if (guard.status === "denied") {
    return null;
  }

  // API injoignable (status 0) : carte d'erreur VISIBLE — plus jamais
  // de page blanche limitée au header/footer.
  if (guard.status === "error") {
    return (
      <main className="db-main" style={{ maxWidth: 760 }}>
        <div
          className="db-section"
          role="alert"
          style={{
            background: "var(--color-surface, #fff)",
            border: "1px solid rgba(212,175,55,0.4)",
            borderRadius: 12,
            padding: "36px 28px",
            textAlign: "center",
            marginTop: 48,
          }}
        >
          <h1 style={{ fontSize: "1.35rem", marginBottom: 12 }}>
            Espace client indisponible
          </h1>
          <p style={{ color: "var(--color-text-muted, #556)", marginBottom: 20 }}>
            Le service est momentanément injoignable et vos informations
            n&apos;ont pas pu être chargées. Vérifiez votre connexion puis
            réessayez dans quelques instants.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Réessayer
            </button>
            <Link className="btn btn-outline" href={routes.contact}>
              Contacter le support
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Bannière de vérification e-mail persistante (non fermable) en haut
  // de l'espace client tant que email_verified=false (CONTRAT-VERIF).
  return (
    <>
      <VerificationBanner locale={locale} />
      <EspaceClient locale={locale} />
    </>
  );
}
