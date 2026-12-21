// ==========================================================
// FEDPAWA — Stockage des brouillons (mandat 2026-12)
//
// Problème traité : les brouillons de souscription étaient
// stockés dans localStorage sous des clés GLOBALES, sans
// lien avec le compte. Sur un même navigateur, un utilisateur
// B reconnecté sur un autre compte voyait les données saisies
// par l'utilisateur A (nom, NIU/RCCM, téléphone, adresse...).
//
// Principes :
//  1. Chaque brouillon porte son propriétaire (`__owner` = e-mail
//     du compte connecté) ; à la lecture, un brouillon dont le
//     propriétaire ne correspond pas à la session courante est
//     purgé silencieusement — jamais affiché à un autre compte.
//  2. Les brouillons legacy sans propriétaire sont considérés
//     comme périmés et purgés (aucune donnée héritée).
//  3. La déconnexion purge toutes les données de brouillon :
//     un utilisateur déconnecté ne laisse rien dans le cache du
//     navigateur qui puisse fuiter vers le compte suivant.
// ==========================================================

/** Champ portant l'identité du propriétaire dans le JSON du brouillon. */
export const DRAFT_OWNER_FIELD = "__owner";

/** Clés de brouillons actifs (un par service). */
export const DRAFT_KEYS = {
  domiciliation: "souscription_domiciliation_draft_v1",
  creation: "souscription_creation_draft_v1",
  contrats: "souscription_contrats_draft_v1",
  oapi: "souscription_oapi_draft_v1",
  conseilFiscal: "souscription_conseil_fiscal_draft_v1",
} as const;

/** Clé du dossier redirigé vers le tunnel signature/paiement. */
export const REDIRECT_DRAFT_ID_KEY = "fedpawa_redirect_draft_id";
/** Propriétaire du dossier redirigé (e-mail, même mécanique). */
export const REDIRECT_DRAFT_OWNER_KEY = "fedpawa_redirect_draft_owner";

/** Clés legacy / mortes à purger (aucune lecture légitime restante). */
export const LEGACY_STORAGE_KEYS = [
  "abonnement_data",
  "fedpawa_redirect_token",
  "fedpawa_payment_pending",
  "fedpawa_formulaire_state_",
  "fedpawa_celebration",
  "fedpawa_celebration_service",
] as const;

/** Toutes les clés liées aux données de souscription d'un compte. */
export const ALL_SUBSCRIPTION_KEYS: string[] = [
  ...Object.values(DRAFT_KEYS),
  REDIRECT_DRAFT_ID_KEY,
  REDIRECT_DRAFT_OWNER_KEY,
  ...LEGACY_STORAGE_KEYS,
];

/** Lit un brouillon brut et en extrait { data, owner }. */
export function readRawDraft(key: string): { data: Record<string, any>; owner: string | null } | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const owner = typeof data[DRAFT_OWNER_FIELD] === "string" ? data[DRAFT_OWNER_FIELD] : null;
    return { data, owner };
  } catch {
    return null;
  }
}

/** Écrit un brouillon en estampant le propriétaire de la session. */
export function writeDraft(key: string, data: Record<string, any>, owner: string | null): void {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ ...data, [DRAFT_OWNER_FIELD]: owner ?? "anon" })
    );
  } catch {
    /* quota / navigation privée : dégradation silencieuse */
  }
}

/** Purge une clé de stockage (sans exception). */
export function purgeKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignoré */
  }
}

/**
 * Purge TOUTES les données de souscription liées au compte courant
 * (brouillons, redirection tunnel, clés legacy). Appelée au logout
 * et à la lecture d'un brouillon dont le propriétaire ne correspond pas.
 */
export function purgeAllSubscriptionData(): void {
  ALL_SUBSCRIPTION_KEYS.forEach(purgeKey);
}
