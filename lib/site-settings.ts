// ============================================================
// FEDPAWA — Paramètres publics du site (mandat 2026-12-24)
//
// Lecture du réglage global piloté depuis l'onglet « Paramètres »
// du dashboard administrateur (GET /api/v1/settings, public — ces
// valeurs ne contrôlent que des parcours UX, rien de sensible) :
//   - email_verification_enabled : tout le processus de vérification
//     de l'e-mail (inscription, gate 403, bannière) ;
//   - payment_link_email_enabled : envoi du lien de paiement par
//     e-mail avant d'ouvrir la page de paiement. Désactivé :
//     après le formulaire, le client voit DIRECTEMENT la facture et
//     le formulaire de paiement sur la page de la phase 2.
//
// Défauts (côté serveur) : les DEUX réglages sont DÉSACTIVÉS —
// expérience directe pour des utilisateurs sérieux et pressés ;
// l'administrateur les réactive à la demande pour remettre les
// barrières de sécurité.
//
// Cache mémoire de 30 s par page : un seul appel pendant un parcours.
// ============================================================

import { apiGet } from "@/lib/api";

export interface SiteSettings {
  email_verification_enabled: boolean;
  payment_link_email_enabled: boolean;
}

const CACHE_TTL_MS = 30_000;

let cache: { at: number; data: SiteSettings } | null = null;
let inflight: Promise<SiteSettings> | null = null;

/** Défauts sûrs si l'API est injoignable : parcours direct. */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  email_verification_enabled: false,
  payment_link_email_enabled: false,
};

export async function fetchSiteSettings(force = false): Promise<SiteSettings> {
  if (!force && cache && Date.now() - cache.at < CACHE_TTL_MS) {
    return cache.data;
  }
  if (!force && inflight) return inflight;
  inflight = (async () => {
    try {
      const data = await apiGet<Partial<SiteSettings>>("/api/v1/settings");
      const merged: SiteSettings = {
        email_verification_enabled: data?.email_verification_enabled === true,
        payment_link_email_enabled: data?.payment_link_email_enabled === true,
      };
      cache = { at: Date.now(), data: merged };
      return merged;
    } catch {
      // API injoignable : les défauts (parcours direct) s'appliquent,
      // sans bloquer l'utilisateur.
      cache = { at: Date.now(), data: DEFAULT_SITE_SETTINGS };
      return DEFAULT_SITE_SETTINGS;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}
