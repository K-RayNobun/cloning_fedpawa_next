// ============================================================================
// FEDPAWA — Normalisation / validation du numéro de téléphone Campay
// ============================================================================
// Le tunnel de souscription et les pages de paiement (SouscriptionNouveauFlux,
// PaiementDynamiqueClient) saisissent un numéro Mobile Money camerounais.
// Campay attend le format international +2376XXXXXXXX ; côté interface, on
// accepte volontairement les variantes courantes saisies par les clients :
//   +237 6 72 03 98 43 · 0672039843 · 672039843 · 00237672039843 · 237672039843
// (espaces, tirets et points tolérés). La validation et l'envoi sont centralisés
// ici ; l'API normalise aussi (CampayService::normalizePhone) — défense en
// profondeur, le frontend reste la première barrière.
// ============================================================================

/** Pattern HTML (attribut pattern) — indicatif facultatif, 9 chiffres commençant par 6. */
export const CAMEROON_PHONE_PATTERN = "^(\\+237|237|00237|0)?6[0-9]{8}$";

/** Texte d'aide affiché sous le champ de saisie (label frontend). */
export const PHONE_FORMAT_HINT =
  "Format attendu : +237 6 XX XX XX XX (ex : +237 6 72 03 98 43). " +
  "Accepte aussi : 0672039843, 672039843, +237 6 72 03 98 43, 00237672039843, etc.";

/** Message d'erreur quand le numéro ne correspond à aucun format accepté. */
export const PHONE_INVALID_MESSAGE =
  "Numéro invalide. Format attendu : +237 6 XX XX XX XX (ex : +237 6 72 03 98 43). " +
  "Accepte aussi : 0672039843, 672039843, 00237672039843, etc.";

/**
 * Numéro camerounais Mobile Money valide ?
 * Tolère espaces/tirets/points/parenthèses et tous les indicatifs listés en tête.
 */
export function isValidCameroonPhone(value: string): boolean {
  if (!value) return false;
  // Conserve les chiffres et le « + » de tête uniquement.
  const cleaned = value.replace(/[\s.\-()]/g, "");
  return new RegExp(CAMEROON_PHONE_PATTERN).test(cleaned);
}

/**
 * Normalise vers le format attendu par Campay : +2376XXXXXXXX.
 * « 672039843 » → « +237672039843 », « 0672039843 » → « +237672039843 »,
 * « 00237672039843 » → « +237672039843 », « +237 6 72 03 98 43 » → inchangé
 * (espaces retirés).
 */
export function normalizeCameroonPhone(value: string): string {
  if (!value) return value;
  let s = value.replace(/[\s.\-()]/g, "");
  if (s.startsWith("+237")) return s;
  if (s.startsWith("00237")) return "+237" + s.slice(5);
  if (s.startsWith("237")) return "+" + s;
  if (s.startsWith("0")) return "+237" + s.slice(1);
  return "+237" + s;
}
