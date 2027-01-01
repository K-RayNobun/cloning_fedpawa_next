// ==========================================================
// FEDPAWA — garde « user » (audit #2, P0)
// Parité auth-guard.js source data-auth="user" : page réservée à
// tout utilisateur connecté (client OU admin). Anonyme →
// redirection vers /authentification?next=<page courante>.
// CLIENT-SIDE uniquement (JS redirect comme le source) : le
// prérendu statique reste intact, la page générée est rendue
// puis remplacée au navigateur — pas de server redirect.
//
// Mandat partenaire 2027-01-01 : SEUL LE CLIENT peut souscrire —
// un compte admin ou partenaire qui ouvre une page de souscription
// n'est plus redirigé silencieusement mais reçoit le statut
// « blocked_staff » : le garde affiche le message d'erreur explicite
// (« Les souscriptions ne sont pas disponibles pour votre compte. »).
// ==========================================================

"use client";

import { useEffect, useState } from "react";
import { fetchMe, type UserRole } from "@/lib/auth";
import { routesFor } from "@/lib/routes";
import type { Locale } from "@/lib/i18n";

export type UserGuardStatus =
  | "checking"
  | "denied"
  | "allowed"
  | "error"
  /** Connecté mais ni client ni anonyme (admin / partenaire) : souscription interdite. */
  | "blocked_staff";

export interface UserGuardResult {
  status: UserGuardStatus;
  role: UserRole | null;
}

/**
 * Garde data-auth="user" : tout utilisateur connecté passe
 * (client ou admin), l'anonyme est expulsé vers l'authentification
 * avec ?next= pour revenir après connexion (parité redirectTo
 * du source : pathname + search préservés).
 * Un compte ADMIN ou PARTENAIRE reçoit « blocked_staff » : seul le
 * client peut souscrire (mandat 2027-01-01, SPEC §6.3).
 */
export function useUserPageGuard(locale: Locale = "fr"): UserGuardResult {
  const [result, setResult] = useState<UserGuardResult>({
    status: "checking",
    role: null,
  });

  useEffect(() => {
    let cancelled = false;

    fetchMe()
      .then((me) => {
        if (cancelled) return;
        if (me.authenticated) {
          const role = me.role ?? "client";
          if (role === "admin" || role === "partenaire") {
            setResult({ status: "blocked_staff", role });
            return;
          }
          setResult({ status: "allowed", role });
          return;
        }
        // Anonyme : expulsion vers l'authentification avec ?next=
        // (window.location.replace = parité source auth-guard.js).
        // next = pathname+search courant : forcément interne, mais la
        // garde isSafeNextPath est appliquée par le consommateur
        // (Auth.tsx) — ici on n'introduit jamais d'URL externe.
        setResult({ status: "denied", role: null });
        const routes = routesFor(locale);
        const next = encodeURIComponent(
          window.location.pathname + window.location.search,
        );
        window.location.replace(`${routes.auth}?next=${next}`);
      })
      .catch(() => {
          // F21 (audit défaillance 21) : API injoignable — status "error"
          // (aucune redirection ne peut décider), le consommateur affiche
          // « service momentanément indisponible » au lieu d'un écran blanc.
          if (!cancelled) setResult({ status: "error", role: null });
        });

    return () => {
      cancelled = true;
    };
  }, [locale]);

  return result;
}

/**
 * Écran d'erreur standard « souscription refusée » pour admin et
 * partenaire (mandat 2027-01-01) — partagé par les gardes de
 * souscription (générique phase 1 + domiciliation).
 */
export function SouscriptionInterditeEcran() {
  return (
    <div className="container px-4 py-20 text-center" role="alert">
      <div className="alert alert-warning">
        <h3>Souscription non disponible</h3>
        <p>
          Seuls les comptes clients peuvent souscrire à un service. Les
          souscriptions ne sont pas disponibles pour votre type de compte
          (administrateur ou partenaire).
        </p>
        <p style={{ marginTop: 12, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <a href="/" className="btn btn-outline btn-sm">Retour à l&apos;accueil</a>
          <a href="/contact" className="btn btn-outline btn-sm">Contactez-nous</a>
        </p>
      </div>
    </div>
  );
}
