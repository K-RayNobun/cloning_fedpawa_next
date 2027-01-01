// ==========================================================
// FEDPAWA — Catalogue des 20 types de contrats pour la combobox
// du formulaire de souscription (recherche instantanée).
//
// ADAPTATEUR sur la source unique des tarifs (lib/tarifs.ts) :
// les forfaits (15) sont répartis en 2 catégories (standard /
// complexe) et les audits de tiers (5) forment la 3e catégorie
// « sur devis personnalisé » — exactement les 3 catégorisations
// de la GRILLE FEDPAWA.pdf §4. Aucun prix ni code pack n'est
// dupliqué ici.
// ==========================================================

import { FORFAITS_CONTRATS, AUDITS_SUR_DEVIS } from "@/lib/tarifs";

export type ContratTypeId = string; // code pack backend (ex. « contrats-nda »)

export type ContratType = {
  id: ContratTypeId;
  label: string;
  /** Honoraires FEDPAWA en FCFA — 0 = sur devis personnalisé (audits). */
  price: number;
};

export type ContratCategory = {
  id: string;
  label: string;
  types: ContratType[];
};

/** Les 3 catégorisations exactes du document, dans l'ordre. */
export const CONTRATS_CATEGORIES: ContratCategory[] = [
  {
    id: "standards",
    label: "A. Forfaits actes standards (50 000 – 150 000 FCFA)",
    types: FORFAITS_CONTRATS.filter((f) => f.categorie === "standard").map((f) => ({
      id: f.packCode,
      label: f.acte,
      price: f.honorairesFCFA,
    })),
  },
  {
    id: "complexes",
    label: "B. Forfaits actes complexes (150 000 – 500 000 FCFA)",
    types: FORFAITS_CONTRATS.filter((f) => f.categorie === "complexe").map((f) => ({
      id: f.packCode,
      label: f.acte,
      price: f.honorairesFCFA,
    })),
  },
  {
    id: "audits",
    label: "C. Audits juridiques de tiers — sur devis personnalisé",
    types: AUDITS_SUR_DEVIS.map((a) => ({
      id: a.packCode,
      label: a.acte,
      price: 0,
    })),
  },
];

/** Liste plate des 20 types (ordre exact du document). */
export const CONTRATS_TYPES: ContratType[] = CONTRATS_CATEGORIES.flatMap((c) => c.types);

/** Option « Autre » (mandat 2027-01) : en fin de liste — sélection → modale
 *  d'orientation vers le support (mode « Type de contrat ») + devis
 *  personnalisé (code pack « contrats-autre », prix 0 côté API). */
export const CONTRATS_AUTRE_ID = "contrats-autre";

/** Catégorie terminale de la combobox : l'option « Autre ». */
export const CONTRATS_AUTRE_GROUPE: ContratCategory = {
  id: "autre",
  label: "Hors catalogue",
  types: [
    { id: CONTRATS_AUTRE_ID, label: "Autre — mon type de contrat n'est pas listé", price: 0 },
  ],
};

/** Retrouve un type par son code pack. */
export function contratTypeById(id: string): ContratType | undefined {
  return CONTRATS_TYPES.find((t) => t.id === id);
}

/** Libellé lisible d'un type (fallback : le code brut). */
export function contratTypeLabel(id: string): string {
  return contratTypeById(id)?.label ?? id;
}

/** Prix catalogue (FCFA) d'un type — 0 signifie « sur devis personnalisé ». */
export function contratTypePrice(id: string): number {
  return contratTypeById(id)?.price ?? 0;
}
