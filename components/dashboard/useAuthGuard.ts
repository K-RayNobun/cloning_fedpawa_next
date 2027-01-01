// ==========================================================
// FEDPAWA — garde d'accès vague D (parité auth-guard.js source)
// data-auth="client" : clients uniquement (admin → dashboard admin,
// anonyme → authentification) ; data-auth="admin" : admins uniquement
// (client → espace client, anonyme → authentification).
// Rôle depuis GET /api/v1/auth/me (toujours 200). Dégradation
// gracieuse : API injoignable → page visible (cohérent source).
// Token Bearer : lib/auth.ts (localStorage "fedpawa_token").
// ==========================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchMe, type UserRole } from "@/lib/auth";
import { routesFor } from "@/lib/routes";
import type { Locale } from "@/lib/i18n";

export type GuardStatus = "checking" | "denied" | "allowed" | "error";

export interface GuardResult {
  status: GuardStatus;
  role: UserRole | null;
}

/**
 * Vérifie le rôle via /api/v1/auth/me et redirige si nécessaire.
 * - "checking" tant que la vérification court (rendu vide, parité
 *   auth-guard.js qui redirige avant tout affichage).
 * - API injoignable : page visible (dégradation gracieuse).
 *
 * Mandat partenaire 2027-01-01 (hiérarchie admin > partenaire > client) :
 * - required "client" : clients uniquement — l'admin part au dashboard
 *   admin, le PARTENAIRE est renvoyé sur /admin-dashboard?tab=tickets
 *   (son espace de travail, SPEC §3) ;
 * - required "admin" : admins uniquement — le partenaire part aussi
 *   sur ?tab=tickets (pages financières/contrats/paramètres) ;
 * - required "staff" : admin OU partenaire (dashboard admin, boîte
 *   mail, publications) — le client reste renvoyé vers son espace.
 */
export function useAuthGuard(
  required: "client" | "admin" | "staff",
  locale: Locale = "fr",
): GuardResult {
  const router = useRouter();
  const routes = routesFor(locale);
  const [result, setResult] = useState<GuardResult>({
    status: "checking",
    role: null,
  });

  useEffect(() => {
    let cancelled = false;

    const apply = (role: UserRole | null) => {
      if (cancelled) return;
      if (required === "client") {
        if (!role) {
          setResult({ status: "denied", role: null });
          router.replace(routes.auth);
          return;
        }
        if (role === "admin") {
          setResult({ status: "denied", role });
          router.replace(routes.adminDashboard);
          return;
        }
        if (role === "partenaire") {
          // SPEC §6.2 : l'espace client est fermé au partenaire —
          // redirection vers son onglet d'accueil « Support Client ».
          setResult({ status: "denied", role });
          router.replace(`${routes.adminDashboard}?tab=tickets`);
          return;
        }
      } else if (required === "admin") {
        if (!role) {
          setResult({ status: "denied", role: null });
          router.replace(routes.auth);
          return;
        }
        if (role !== "admin") {
          setResult({ status: "denied", role });
          if (role === "partenaire") {
            // Pages réservées à l'admin (financier, juridique, système) :
            // le partenaire retourne à son espace de travail.
            router.replace(`${routes.adminDashboard}?tab=tickets`);
          } else {
            router.replace(routes.espaceClient);
          }
          return;
        }
      } else if (required === "staff") {
        if (!role) {
          setResult({ status: "denied", role: null });
          router.replace(routes.auth);
          return;
        }
        if (role === "client") {
          setResult({ status: "denied", role });
          router.replace(routes.espaceClient);
          return;
        }
      }
      setResult({ status: "allowed", role });
    };

    fetchMe()
      .then((me) => {
        const role = me.authenticated ? (me.role ?? "client") : null;
        if (!cancelled) apply(role);
      })
      .catch((err: Error & { status?: number }) => {
        // API injoignable (status 0 / réseau) : on ne peut pas vérifier le
        // rôle. Statut "error" — le composant gardé affiche une carte
        // d'erreur VISIBLE au lieu d'une page blanche (recette 2026-12 :
        // l'espace client ne montrait que le header et le footer).
        // Un 401/403 (API vivante mais refus) reste une redirection denied.
        const status = err?.status ?? 0;
        if (!cancelled) {
          if (status === 0) setResult({ status: "error", role: null });
          else setResult({ status: "denied", role: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [required, locale, router, routes.auth, routes.adminDashboard, routes.espaceClient]);

  return result;
}
