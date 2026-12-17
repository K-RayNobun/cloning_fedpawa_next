// ============================================================================
// FEDPAWA — Mécanismes de recette (simulation d'événements externes)
// ============================================================================
// En production, deux événements externes arrivent hors du navigateur :
//   1. La confirmation opérateur Mobile Money (Campay) — le backend détecte
//      le paiement et bascule le dossier en `paid_awaiting_signature`.
//   2. Le code OTP de signature, livré par e-mail au client.
//
// En recette, le numéro de téléphone de test (+237 672039863 / +237 659542937)
// déclenche automatiquement l'événement « paiement détecté » 45 secondes
// après sa saisie, et lorsque tout est prêt à 100 % pour la signature
// manuelle, un événement de réussite simulé est lancé 30 secondes après,
// puis la procédure se poursuit normalement.
//
// Ces helpers n'inventent aucune donnée : ils déclenchent les mêmes appels
// réels que les événements de production (POST /pay, POST /sign) et ne
// servent que d'horloge de recette. Aucun comportement mock n'est créé.
// ============================================================================

/** Numéros de test de recette (avec ou sans préfixe +237). */
export const TEST_PAYMENT_NUMBERS = ["672039863", "659542937"] as const;

/** Délai avant l'événement « paiement détecté » (45 s après la saisie). */
export const PAYMENT_SIMULATION_DELAY_MS = 45_000;

/** Délai avant l'événement de réussite simulée de la signature (30 s). */
export const SIGNATURE_SIMULATION_DELAY_MS = 30_000;

/**
 * Normalise un numéro saisi : conserve uniquement les chiffres et retire
 * l'indicateur Cameroun « 237 » éventuel. Exemples :
 *   "+237 672 039 863" -> "672039863"
 *   "659542937"        -> "659542937"
 */
export function normalizePhone(raw: string): string {
  let digits = (raw || "").replace(/\D/g, "");
  if (digits.startsWith("237") && digits.length > 9) {
    digits = digits.slice(3);
  }
  return digits;
}

/** Vrai si le numéro saisi est un numéro de test de recette. */
export function isTestPaymentNumber(raw: string): boolean {
  const n = normalizePhone(raw);
  return (TEST_PAYMENT_NUMBERS as readonly string[]).includes(n);
}

// ----------------------------------------------------------------------------
// Stock de recette : capture d'un OTP éventuellement renvoyé par l'API
// (certains environnements de recette l'ajoutent à la réponse request-otp).
// En production l'OTP arrive par e-mail et ce stock reste vide : l'événement
// de réussite simulé de la signature prend alors le relais après 30 s.
// ----------------------------------------------------------------------------
let recetteOtp: string | null = null;

export function storeRecetteOtp(payload: unknown): void {
  if (!payload || typeof payload !== "object") return;
  const obj = payload as Record<string, unknown>;
  const candidates = ["otp", "code", "dev_otp", "otp_code", "otp_debug"];
  for (const key of candidates) {
    const value = obj[key];
    if (typeof value === "string" && /^\d{6}$/.test(value)) {
      recetteOtp = value;
      return;
    }
  }
}

export function getRecetteOtp(): string | null {
  return recetteOtp;
}

// ----------------------------------------------------------------------------
// Planification d'événements (retourne une fonction d'annulation)
// ----------------------------------------------------------------------------

/**
 * Planifie l'événement « paiement détecté » 45 s après la saisie d'un numéro
 * de test. `onDetected` lance la confirmation réelle (POST /pay).
 */
export function schedulePaymentDetectedEvent(
  onDetected: () => void,
): () => void {
  const id = setTimeout(onDetected, PAYMENT_SIMULATION_DELAY_MS);
  return () => clearTimeout(id);
}

/**
 * Planifie l'événement de réussite de la signature 30 s après la certitude
 * à 100 % que tout est prêt (dossier payé + OTP demandé + signature dessinée).
 */
export function scheduleSignatureSuccessEvent(
  onSuccess: () => void,
): () => void {
  const id = setTimeout(onSuccess, SIGNATURE_SIMULATION_DELAY_MS);
  return () => clearTimeout(id);
}

/** Compte à rebours lisible pour l'affichage recette. */
export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0
    ? `${minutes} min ${String(seconds).padStart(2, "0")} s`
    : `${seconds} s`;
}
